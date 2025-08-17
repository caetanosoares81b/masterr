"use client";
import React, { useState, useEffect } from "react";
import {
  Table,
  Input,
  Select,
  Button,
  message,
  Spin,
  Typography,
  Col,
} from "antd";
import InventarioLayout from "../page";
import { PlusOutlined, SaveOutlined } from "@ant-design/icons";
import { decode } from "jsonwebtoken";

interface DecodedToken { 
  isAdmin: boolean;
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
}

const { Option } = Select;
const { Text } = Typography;

interface AdjustmentRow {
  key: string;
  armazem: string;
  artigo: string;
  tipoDeAjuste: string;
  quantidade: number;
}

const AjustesPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<any[]>([]);
  const [dataSource, setDataSource] = useState<AdjustmentRow[]>([]);
  const [armazens, setArmazens] = useState<any[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [selectedArmazem, setSelectedArmazem] = useState<string | null>(null);
  const [selectedArticleInfo, setSelectedArticleInfo] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [motivo, setMotivo] = useState<string>("");

  useEffect(() => {
    const token = localStorage.getItem("user");
    setToken(token);
    const companyData = localStorage.getItem("companyData");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin=== false){
          console.log(decodedUser);
          setUserId(decodedUser.id);
          setCompanyId(decodedUser.empresa_id);
          return;
        }
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          console.log("dados", companyDataJson);
          setUserId(null);
          setCompanyId(companyDataJson.id);
          fetchData();
          return;
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (companyId && token) {
        const warehousesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_URL_BASE}/armazens/${companyId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!warehousesResponse.ok) {
          throw new Error("Erro ao carregar dados.");
        }
        setArmazens(await warehousesResponse.json());
      }
    } catch (error) {
      console.error(error);
      message.error("Erro ao carregar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const fetchArticless = async () => {
    if (!companyId || !selectedArmazem || !token) {
      setArticles([]);
      return;
    }
    try {
      setLoading(true);
      const articlesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyarmazem/${companyId}/${selectedArmazem}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!articlesResponse.ok) {
        message.error("Erro ao carregar artigos.");
        setArticles([]);
        return;
      }

      const data = await articlesResponse.json();
      console.log("data", data);
      setArticles(data.artigos);
    } catch (error) {
      console.error("Erro ao buscar artigos:", error);
      message.error("Erro ao carregar artigos. Tente novamente.");
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    key: string,
    field: keyof AdjustmentRow,
    value: any
  ) => {
    setDataSource((prev) =>
      prev.map((row) => {
        if (row.key === key) {
          if (field === "quantidade" && row.artigo) {
            const artigo = articles.find((art) => art.id === row.artigo);
            if (artigo) {
              const estoqueAtual = artigo.estoque_reposicao;
              const estoqueMinimo = artigo.estoque_minimo;
              const estoqueMaximo = artigo.estoque_maximo;

              const novaQuantidade =
                row.tipoDeAjuste === "aumento"
                  ? estoqueAtual + value
                  : estoqueAtual - value;

              if (novaQuantidade < estoqueMinimo) {
                message.error(
                  `Ajuste inválido: estoque resultante (${novaQuantidade}) será menor que o estoque mínimo (${estoqueMinimo}).`
                );
                return row;
              }

              if (novaQuantidade > estoqueMaximo) {
                message.error(
                  `Ajuste inválido: estoque resultante (${novaQuantidade}) excede o estoque máximo (${estoqueMaximo}).`
                );
                return row;
              }

              artigo.estoque_reposicao = novaQuantidade;
              setSelectedArticleInfo(artigo);
            }
          }
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };

  const handleArmazemChange = (key: string, armazemId: string) => {
    handleInputChange(key, "armazem", armazemId);
    setSelectedArmazem(armazemId);
    
  };

  const handleArtigoChange = (key: string, artigoId: string) => {
    const artigo = articles.find((art) => art.id === artigoId);
    setSelectedArticleInfo(artigo);
    handleInputChange(key, "artigo", artigoId);
  };

  const handleAddRow = () => {
    const newRow: AdjustmentRow = {
      key: `${Date.now()}`,
      armazem: "",
      artigo: "",
      tipoDeAjuste: "",
      quantidade: 0,
    };
    setDataSource((prev) => [...prev, newRow]);
  };

  const handleSaveAdjustments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL_BASE}/ajusteestoque`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ajustes: dataSource,
            companyId,
            userId,
            motivo,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao salvar ajustes.");
      }

      if (selectedArmazem && companyId && token) {
        const updatedArticlesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyarmazem/${companyId}/${selectedArmazem}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!updatedArticlesResponse.ok) {
          throw new Error("Erro ao carregar artigos atualizados.");
        }
        const updatedArticles = await updatedArticlesResponse.json();
         if (updatedArticles && Array.isArray(updatedArticles.artigos)) {
            setArticles(updatedArticles.artigos); 
         } else {
             console.error("Resposta inválida do servidor:", updatedArticles);
             message.error("Erro ao atualizar a lista de artigos. Verifique o console.");
         }
      }

      message.success("Ajustes salvos com sucesso!");
    } catch (error) {
      console.error(error);
      message.error("Erro ao salvar ajustes. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Armazem",
      dataIndex: "armazem",
      key: "armazem",
      render: (_: any, record: AdjustmentRow) => (
        <Select
          value={record.armazem}
          onChange={(value) => handleArmazemChange(record.key, value)}
          placeholder="Selecione um armazem"
          style={{ width: "100%" }}
          showSearch  
          filterOption={(input:any, option:any) =>
             (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
       }
        >
          {armazens.map((armazem) => (
            <Option key={armazem.id} value={armazem.id} label={armazem.descricao}>
              {armazem.descricao}
            </Option>
          ))}
        </Select>
      ),
    },
    {
      title: "Artigo",
      dataIndex: "artigo",
      key: "artigo",
      render: (_: any, record: AdjustmentRow) => (
        <Select
          value={record.artigo}
          onChange={(value) => handleArtigoChange(record.key, value)}
          placeholder="Selecione um artigo"
          style={{ width: "100%" }}
          disabled={!record.armazem}
          showSearch  
          filterOption={(input:any, option:any) =>
             (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
       }
        >
          {articles &&
            articles.map &&
            articles.map((artigo) => (
              <Option key={artigo.id} value={artigo.id} label={artigo.descricao}>
                {artigo.descricao}
              </Option>
            ))}
        </Select>
      ),
    },
    {
      title: "Tipo de Ajuste",
      dataIndex: "tipoDeAjuste",
      key: "tipoDeAjuste",
      render: (_: any, record: AdjustmentRow) => (
        <Select
          value={record.tipoDeAjuste}
          onChange={(value) =>
            handleInputChange(record.key, "tipoDeAjuste", value)
          }
          placeholder="Selecione o tipo"
          style={{ width: "100%" }}
        >
          <Option value="aumento">aumento</Option>
          <Option value="redução">redução</Option>
        </Select>
      ),
    },
    {
      title: "Quantidade",
      dataIndex: "quantidade",
      key: "quantidade",
      render: (_: any, record: AdjustmentRow) => (
        <Input
          type="number"
          value={record.quantidade}
          onChange={(e) =>
            handleInputChange(record.key, "quantidade", Number(e.target.value))
          }
        />
      ),
    },
    {
      title: "Ações",
      dataIndex: "acoes",
      key: "acoes",
      render: (_: any, record: AdjustmentRow) => (
        <Button
          danger
          onClick={() =>
            setDataSource((prev) =>
              prev.filter((row) => row.key !== record.key)
            )
          }
        >
          Remover
        </Button>
      ),
    },
  ];

  return (
    <InventarioLayout>
      <Spin spinning={loading}>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" onClick={handleAddRow} icon={<PlusOutlined />}>
            Adicionar Ajuste
          </Button>
          <Button
            type="primary"
            onClick={handleSaveAdjustments}
            icon={<SaveOutlined />}
            style={{ marginLeft: 8 }}
          >
            Salvar Ajustes
          </Button>
        </div>

        <div className="flex justify-between items-center">
          <Col span={12}>
            <Text strong>Motivo</Text>
            <Input.TextArea
              rows={4}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Digite o motivo do ajuste"
              style={{ marginTop: 8 }}
            />
          </Col>
          <div className="w-52">
            <Text strong>Informações de Estoque</Text>
            {selectedArticleInfo ? (
              <div>
                <div>
                  <Text>Estoque Atual: </Text>
                  <Text
                    strong
                    style={{
                      color:
                        selectedArticleInfo.estoque_reposicao < 0
                          ? "red"
                          : "black",
                    }}
                  >
                    {selectedArticleInfo.estoque_reposicao}
                  </Text>
                </div>
                <div>
                  <Text>Estoque Mínimo: </Text>
                  <Text
                    strong
                    style={{
                      color:
                        selectedArticleInfo.estoque_minimo < 0
                          ? "red"
                          : "black",
                    }}
                  >
                    {selectedArticleInfo.estoque_minimo}
                  </Text>
                </div>
                <div>
                  <Text>Estoque Máximo: </Text>
                  <Text
                    strong
                    style={{
                      color:
                        selectedArticleInfo.estoque_maximo < 0
                          ? "red"
                          : "black",
                    }}
                  >
                    {selectedArticleInfo.estoque_maximo}
                  </Text>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <Table
          dataSource={dataSource}
          columns={columns}
          rowKey="key"
          pagination={false}
          bordered
        />
      </Spin>
    </InventarioLayout>
  );
};

export default AjustesPage;