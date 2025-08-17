"use client";
import React, { useState, useEffect } from "react";
import { Table, Input, Select, Button, message, Spin, Typography, Row, Col } from "antd";
import InventarioLayout from "../page";
import { PlusOutlined, SaveOutlined } from "@ant-design/icons";
import { jwtDecode } from "jwt-decode";

const { Option } = Select;
const { Text } = Typography;

interface AdjustmentRow {
  key: string;
  artigo: string;
  tipoDeAjuste: string;
  quantidade: number;
}

interface TokenPayload {
  id: string;
  exp?: number;
}

const AjustesPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<any[]>([]);
  const [dataSource, setDataSource] = useState<AdjustmentRow[]>([]);
  const [armazens, setArmazens] = useState<any[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [selectedArticleInfo, setSelectedArticleInfo] = useState<any>(null);
  const [ajuste, setAjuste] = useState<string>();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const companyData = JSON.parse(localStorage.getItem("companyData") || "{}");
        if (token) {
          const decoded: TokenPayload = jwtDecode(token);
          setUserId(decoded.id);
        }
        if (companyData?.id) {
          setCompanyId(companyData.id);

          const [articlesResponse, warehousesResponse] = await Promise.all([ 
            fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${companyData.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
            fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/armazens/${companyData.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ]);

          if (!articlesResponse.ok || !warehousesResponse.ok) {
            throw new Error("Erro ao carregar dados.");
          }

          setArticles(await articlesResponse.json());
          setArmazens(await warehousesResponse.json());
        }
      } catch (error) {
        console.error(error);
        message.error("Erro ao carregar dados. Tente novamente.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (key: string, field: keyof AdjustmentRow, value: any) => {
    setAjuste(value);
    
    setDataSource((prev) =>
      prev.map((row) => {
        if (row.key === key) {
          if (field === "quantidade" && row.artigo) {
            const artigo = articles.find((art) => art.id === row.artigo);
            if (artigo) {
              const estoqueAtual = artigo.estoque_reposicao;
              const estoqueMinimo = artigo.estoque_minimo;
              const estoqueMaximo = artigo.estoque_maximo;
  
              // Calculando o novo estoque dependendo do tipo de ajuste
              const novaQuantidade =
                row.tipoDeAjuste === "aumento" ? estoqueAtual + value : estoqueAtual - value;
  
              // Verifica se o ajuste é válido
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
  
              // Atualiza o artigo com o novo estoque calculado
              artigo.estoque_reposicao = novaQuantidade;
  
              // Atualiza as informações de estoque instantaneamente
              setSelectedArticleInfo(artigo);
            }
          }
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };
  

  const handleArtigoChange = (key: string, artigoId: string) => {
    const artigo = articles.find((art) => art.id === artigoId);
    setSelectedArticleInfo(artigo);
    handleInputChange(key, "artigo", artigoId);
  };

  const handleAddRow = () => {
    const newRow: AdjustmentRow = {
      key: `${Date.now()}`,
      artigo: "",
      tipoDeAjuste: "",
      quantidade: 0,
    };
    setDataSource((prev) => [...prev, newRow]);
  };

  const handleSaveAdjustments = async () => {
    try {
      setLoading(true);
      // Envia os ajustes para o servidor
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/ajusteestoque`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ ajustes: dataSource, companyId, userId }),
      });
  
      if (!response.ok) {
        throw new Error("Erro ao salvar ajustes.");
      }
  
      // Após salvar, atualize os artigos com os ajustes aplicados
      const updatedArticlesResponse = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${companyId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
  
      if (!updatedArticlesResponse.ok) {
        throw new Error("Erro ao carregar artigos atualizados.");
      }
  
      const updatedArticles = await updatedArticlesResponse.json();
      setArticles(updatedArticles); // Atualiza os artigos no estado
  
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
      title: "Artigo",
      dataIndex: "artigo",
      key: "artigo",
      render: (_: any, record: AdjustmentRow) => (
        <Select
          value={record.artigo}
          onChange={(value) => handleArtigoChange(record.key, value)}
          placeholder="Selecione um artigo"
          style={{ width: "100%" }}
        >
          {articles.map((artigo) => (
            <Option key={artigo.id} value={artigo.id}>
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
          onChange={(value) => handleInputChange(record.key, "tipoDeAjuste", value)}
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
          onChange={(e) => handleInputChange(record.key, "quantidade", Number(e.target.value))}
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
            setDataSource((prev) => prev.filter((row) => row.key !== record.key))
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
                    style={{ color: selectedArticleInfo.estoque_reposicao < 0 ? "red" : "black" }}
                  >
                    {selectedArticleInfo.estoque_reposicao}
                  </Text>
                </div>
                <div>
                  <Text>Estoque Mínimo: </Text>
                  <Text
                    strong
                    style={{ color: selectedArticleInfo.estoque_minimo < 0 ? "red" : "black" }}
                  >
                    {selectedArticleInfo.estoque_minimo}
                  </Text>
                </div>
                <div>
                  <Text>Estoque Máximo: </Text>
                  <Text
                    strong
                    style={{ color: selectedArticleInfo.estoque_maximo < 0 ? "red" : "black" }}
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
