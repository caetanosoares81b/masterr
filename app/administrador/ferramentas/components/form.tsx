"use client";

import { Tabs, Upload, Button, Table, message, Row, Col, Card, Typography, Spin } from "antd";
import { UploadOutlined, DownloadOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";
import { useEffect, useState } from "react";
import { decode } from "jsonwebtoken";

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE || "";
const { TabPane } = Tabs;
const { Title, Paragraph } = Typography;

type Column = { title: string; dataIndex: string; key: string };
type DataType = {
  artigo: any[];
  artigoCompostos: any[];
  clientes: any[];
  fornecedores: any[];
  armazens: any[];
};

const ERPConfigPage = () => {
  const [data, setData] = useState<DataType>({
    artigo: [],
    artigoCompostos: [],
    clientes: [],
    fornecedores: [],
    armazens: [],
  });

  type DecodedToken = {
    plano: any;
    empresa_id: any;
    empresa: any;
    nome: string;
    id: string;
  };
  const [loading, setLoading] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);

  const fetchData = async (id: string) => {
    console.log(`Iniciando busca de dados para a empresa com ID: ${id}`);
    try {
      setLoading(true);

      const endpoints = [
        { key: "artigo", url: `/artigosbyuser/${id}` },
        { key: "artigoCompostos", url: `/artigoCompostos/${id}` },
        { key: "clientes", url: `/clientes/${id}` },
        { key: "fornecedores", url: `/fornecedores/${id}` },
        { key: "armazens", url: `/armazens/${id}` },
      ];

      const results = await Promise.all(
        endpoints.map(async (endpoint) => {
          try {
            const response = await fetch(`${URL_BASE}${endpoint.url}`, {
              headers: { Authorization: `Bearer ${localStorage.getItem("user")}` },
            });
            if (!response.ok) throw new Error(`Erro ${response.status}: ${response.statusText}`);
            const jsonData = await response.json();
            console.log(`Dados carregados para ${endpoint.key}:`, jsonData);
            return jsonData;
          } catch (error) {
            console.error(`Erro ao buscar ${endpoint.key}:`, error);

            return [];
          }
        })
      );

      const updatedData = results.reduce((acc, curr, index) => {
        acc[endpoints[index].key as keyof DataType] = curr;
        return acc;
      }, {} as DataType);

      setData(updatedData);
    } catch (error) {
      console.error("Erro inesperado ao buscar dados:", error);
      message.error("Erro ao carregar dados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");

    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (!decodedUser.plano) {
          setCompanyId(decodedUser.empresa_id);
          fetchData(decodedUser.empresa_id);
          return;
        }
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          console.log("dados", companyDataJson);
          setCompanyId(companyDataJson.id);
          fetchData(companyDataJson.id);
          return;
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []); // Empty dependency array prevents multiple executions

  const handleImport = async (file: File, key: keyof DataType) => {
    console.log(`Iniciando importação para ${key}`);
    try {
      const formData = new FormData();
      formData.append("file", file);
      // Enviando o "empresa_id" junto com o arquivo
      formData.append("empresa_id", companyId!);

      // Define a rota de importação de acordo com o key
      const endpoint =
        key === "armazens"
          ? "ImportArmazem"
          : key === "fornecedores"
          ? "importFornecedores"
          : key === "artigo"
          ? "ImportArtigos"
          : key === "artigoCompostos"
          ? "importCompositeArticles"
          : key === "clientes"
          ? "ImportClientes"
          : key;
      console.log("Endpoint definido para importação:", endpoint);

      const token = localStorage.getItem("user");

      const response = await fetch(`${URL_BASE}/${endpoint}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok)
        throw new Error(`Erro do servidor: ${response.statusText}`);

      message.success(`Dados de ${key} importados com sucesso!`);
      fetchData(companyId!); // Atualiza os dados após a importação
    } catch (error) {
      console.error(`Erro ao importar ${key}:`, error);
      message.error(`Erro ao importar dados de ${key}.`);
    }
  };

  const handleExport = (key: keyof DataType) => {
    console.log(`Iniciando exportação para ${key}`);
    try {
      // Cria uma cópia do array original
      const sanitizedData = data[key].map((item) => {
        // Ajusta cada campo que potencialmente exceda 32767 caracteres
        const maxLength = 32767;
        const newItem: any = {};

        for (const field in item) {
          const value = item[field];
          if (typeof value === "string" && value.length > maxLength) {
            newItem[field] = value.slice(0, maxLength);
          } else {
            newItem[field] = value;
          }
        }
        return newItem;
      });

      const worksheet = XLSX.utils.json_to_sheet(sanitizedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, key);
      XLSX.writeFile(workbook, `${key}.xlsx`);
      message.success(`Dados de ${key} exportados com sucesso!`);
    } catch (error) {
      console.error(`Erro ao exportar ${key}:`, error);
      message.error(`Erro ao exportar dados de ${key}.`);
    }
  };

  const renderTabContent = (key: keyof DataType, columns: Column[]) => (
    <Card bordered={false} style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)" }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: "16px" }}>
        <Col>
          <Upload
            beforeUpload={(file) => {
              handleImport(file, key);
              return false;
            }}
            accept=".xlsx, .xls"
          >
            <Button type="primary" icon={<UploadOutlined />}>
              Importar
            </Button>
          </Upload>
        </Col>
        <Col>
          <Button
            type="default"
            icon={<DownloadOutlined />}
            onClick={() => handleExport(key)}
          >
            Exportar
          </Button>
        </Col>
      </Row>
      <Spin spinning={loading}>
        <Table
          dataSource={key === "artigo" ? data[key].slice(0, 7) : data[key]}
          columns={columns}
          scroll={{ x: "max-content" }}
          bordered
          pagination={key === "artigo" ? false : { pageSize: 10 }}
          locale={{ emptyText: "Nenhum dado disponível" }}
        />
      </Spin>
    </Card>
  );

  const columnsConfig: Record<keyof DataType, Column[]> = {
    armazens: [
      { title: "ID", dataIndex: "id", key: "id" },
      { title: "Nome", dataIndex: "descricao", key: "descricao" },
      { title: "Numero", dataIndex: "numero", key: "numero" },
      { title: "Local", dataIndex: "distritoCidade", key: "distritoCidade" },
    ],
    clientes: [
      { title: "ID", dataIndex: "id", key: "id" },
      { title: "Nome", dataIndex: "nome", key: "nome" },
      { title: "Email", dataIndex: "email", key: "email" },
    ],
    fornecedores: [
      { title: "ID", dataIndex: "id", key: "id" },
      { title: "Nome", dataIndex: "nome", key: "nome" },
      { title: "Nuit", dataIndex: "nuit", key: "nuit" },
    ],
    artigo: [
      { title: "ID", dataIndex: "id", key: "id" },
      { title: "Descrição", dataIndex: "descricao", key: "descricao" },
      { title: "Categoria", dataIndex: "categoria", key: "categoria" },
      { title: "Preço", dataIndex: "preco_compra", key: "preco_compra" },
      { title: "Estoque", dataIndex: "estoque_reposicao", key: "estoque_reposicao" },
    ],
    artigoCompostos: [
      { title: "ID", dataIndex: "id", key: "id" },
      { title: "Artigo ID", dataIndex: "artigo_id", key: "artigo_id" },
    ],
  };

  return (
    <div style={{ padding: "16px", background: "#f5f5f5" }}>
      <Title level={2}>Configuração ERP</Title>
      <Paragraph>Gerencie seus dados de ERP.</Paragraph>
      <Tabs defaultActiveKey="armazens" type="line">
        {Object.keys(columnsConfig).map((key) => (
          <TabPane tab={key} key={key}>
            {renderTabContent(key as keyof DataType, columnsConfig[key as keyof DataType])}
          </TabPane>
        ))}
      </Tabs>
    </div>
  );
};

export default ERPConfigPage;
