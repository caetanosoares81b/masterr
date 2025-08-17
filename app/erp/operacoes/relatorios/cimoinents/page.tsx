/** @format */

"use client";
import { useState, useEffect } from "react";
import {
  Layout,
  Table,
  Button,
  DatePicker,
  Select,
  Space,
  Typography,
  Spin,
  Drawer,
  Descriptions,
  message,
  Card,
} from "antd";
import {
  DownloadOutlined,
  FilePdfOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import ErpLayout from "@/components/admin/erpl4tout";

import { Empresa } from "@/components/types/companyType";
import { jwtDecode } from "jwt-decode";
import { Column, Pie } from "@ant-design/charts";

dayjs.extend(isBetween);

const { Content } = Layout;
const { RangePicker } = DatePicker;
const { Title } = Typography;

type ReportData = {
  artigoCode: any;
  tipo_alteracao: string;
  nome: string;
  data_alteracao: string;
  key: number;
  reportName: string;
  date: string;
  createdBy: string;
  category: string;
  details: string;
};

interface DecodedToken {
  id: number;
  exp?: number;
  perfil: string;
  email: string;
  nome: string;
  posicao: string;
  empresas: string;
}
interface TotalResponse {
  success: boolean;
  data: {
    totalEntrada: string; // Mantendo como string, já que a resposta é em string
    totalSaida: string; // Mantendo como string
  };
}
interface TotaData {
  totalSaida: number;
  totalEntrada: number;
}
export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReportData[]>([]);
  const [filters, setFilters] = useState<{
    dateRange: (Dayjs | null)[] | null;
    category: string | null;
  }>({
    dateRange: null,
    category: null,
  });
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const [company, setCompany] = useState<Empresa | null>(null);
  const [companyId, setCompanyId] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [dataTotal, setDataTotal] = useState<TotaData>();

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE || "";

  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");

    if (companyData) {
      const companyObj = JSON.parse(companyData);
      setCompany(companyObj);
      setCompanyId(companyObj.id);
    }

    if (token) {
      try {
        const decoded: DecodedToken = jwtDecode(token);
        if (decoded.exp && dayjs.unix(decoded.exp).isBefore(dayjs())) {
          message.error("Sessão expirada. Faça login novamente.", 3);
          window.location.href = "/";
        } else {
          setUserId(decoded.id);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
        message.error("Token inválido. Por favor, faça login novamente.", 3);
        window.location.href = "/";
      }
    } else {
      message.warning("Usuário não autenticado. Por favor, faça login.", 3);
      window.location.href = "/";
    }
  }, []);

  const fetchCategories = async (companyId: number) => {
    try {
      const response = await fetch(`${URL_BASE}/tipos-alteracao/${companyId}`, {
        method: "GET",
      });
      if (!response.ok) throw new Error("Erro ao buscar categorias.");

      const result = await response.json(); // Supondo que o retorno seja um array de strings
      setCategories(result);
      console.log(result);
    } catch (error) {
      console.error("Erro ao buscar as categorias:", error);
      message.error("Não foi possível carregar as categorias.");
    }
  };

  const fetchTotal = async (companyId: number) => {
    try {
      // Fazendo a requisição para o endpoint
      const response = await fetch(`${URL_BASE}/estoque/totais/${companyId}`, {
        method: "GET",
      });

      // Verificando se a resposta é ok (status 200)
      if (!response.ok) {
        throw new Error("Erro ao buscar totais.");
      }

      // Processando a resposta como JSON
      const result: TotalResponse = await response.json();

      // Verificando se o resultado é bem-sucedido e se possui os dados esperados
      if (result.success) {
        // Convertendo os valores de string para número
        const totalEntrada = Number(result.data.totalEntrada);
        const totalSaida = Number(result.data.totalSaida);

        // Atualizando o estado com os dados convertidos
        setDataTotal({
          totalEntrada,
          totalSaida,
        });
      } else {
        message.error("Não foi possível carregar os totais.");
      }
    } catch (error) {
      console.error("Erro ao buscar os totais:", error);
      message.error("Não foi possível carregar os totais.");
    }
  };

  useEffect(() => {
    if (companyId) {
      loadData(companyId);

      fetchCategories(companyId);
      fetchTotal(companyId);
    }
  }, [companyId]);

  const loadData = async (id: number) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/reports/${id}`, {
        method: "GET",
      });
      if (!response.ok) throw new Error("Erro ao buscar os relatórios.");
      const result: ReportData[] = await response.json();
      setData(result);
      console.log(result);
    } catch (error) {
      console.error("Erro ao buscar os dados:", error);
      message.error("Erro ao buscar os relatórios.");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    const { dateRange, category } = filters;

    const filteredData = data.filter((item) => {
      const isWithinDateRange =
        !dateRange ||
        (dateRange[0] &&
          dateRange[1] &&
          dayjs(item.data_alteracao).isBetween(
            dateRange[0],
            dateRange[1],
            "day",
            "[]"
          ));

      const isMatchingCategory = !category || item.tipo_alteracao === category;

      return isWithinDateRange && isMatchingCategory;
    });

    return filteredData;
  };

  const handleExport = (format: "pdf" | "excel") => {
    const selectedItems = data.filter((item) =>
      selectedRowKeys.includes(item.key)
    );

    if (format === "pdf") {
      const doc = new jsPDF();

      // Definir margens
      const margin = 10;
      const pageHeight = doc.internal.pageSize.height;
      const pageWidth = doc.internal.pageSize.width;

      // Cabeçalho com dados da empresa (exibido apenas na primeira página)
      let currentPage = 1;

      const printHeader = () => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text("Relatório de Alterações", pageWidth / 2, margin + 10, {
          align: "center",
        });

        // Dados da empresa (exemplo)
        doc.setFontSize(10);
        doc.text("Empresa XYZ", margin, margin + 25);
        doc.text("Endereço: Rua Exemplo, 123", margin, margin + 30);
        doc.text("Telefone: (00) 1234-5678", margin, margin + 35);
        doc.text("Email: contato@empresa.com", margin, margin + 40);

        doc.setFontSize(12);
        const headers = ["Nome", "Data", "Criado Por", "Categoria"];
        const startX = margin;
        const startY = margin + 50;
        const columnWidths = [40, 80, 40, 40];
        const headerHeight = 12;

        // Cabeçalho da tabela
        headers.forEach((header, index) => {
          const cellX =
            startX + columnWidths.slice(0, index).reduce((a, b) => a + b, 0);
          doc.setFillColor(200, 220, 255);
          doc.rect(cellX, startY, columnWidths[index], headerHeight, "F");
          doc.setTextColor(0);
          doc.text(header, cellX + 2, startY + headerHeight - 3);
        });
      };

      // Inicia o cabeçalho na primeira página
      printHeader();

      const startX = margin;
      const startY = margin + 50;
      const rowHeight = 10;
      const columnWidths = [40, 80, 40, 40];
      const headerHeight = 12;

      let rowIndex = 0;
      selectedItems.forEach((item) => {
        let rowY = startY + (rowIndex + 1) * rowHeight + headerHeight;

        // Verifica se precisa de uma nova página
        if (rowY + rowHeight > pageHeight - margin - 20) {
          doc.addPage(); // Adiciona uma nova página
          rowIndex = 0; // Reinicia o contador de linha
          currentPage++;

          // Só adiciona o cabeçalho na primeira página
          if (currentPage === 2) {
            printHeader();
          }

          // Adiciona a numeração da página
          doc.setFontSize(8);
          doc.text(
            `Página ${currentPage}`,
            pageWidth - 30,
            pageHeight - margin - 10
          );
        }

        // Adiciona a linha da tabela
        const rowData = [
          item.artigoCode,
          item.data_alteracao,
          item.nome,
          item.tipo_alteracao,
        ];

        rowData.forEach((cell, colIndex) => {
          const cellX =
            startX + columnWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
          const rowColor =
            rowIndex % 2 === 0 ? [240, 240, 240] : [255, 255, 255];
          doc.setFillColor(rowColor[0], rowColor[1], rowColor[2]);
          doc.rect(cellX, rowY, columnWidths[colIndex], rowHeight, "F");
          doc.setTextColor(0);
          doc.text(String(cell), cellX + 2, rowY + rowHeight - 3);
        });

        rowIndex++;
      });

      // Adiciona o rodapé com a numeração da página em todas as páginas
      doc.setFontSize(8);
      doc.setTextColor(100);
      doc.text(
        `Impresso por: ${localStorage.getItem("usuarioNome") || "Admin"}`,
        margin,
        pageHeight - margin - 10
      );
      doc.text(
        `Data de Geração: ${new Date().toLocaleDateString()}`,
        pageWidth - 90,
        pageHeight - margin - 10
      );

      // Adiciona a numeração da página apenas na última linha
      if (rowIndex % 2 === 0) {
        doc.text(
          `Página ${currentPage}`,
          pageWidth - 30,
          pageHeight - margin - 10
        );
      }

      // Salva o arquivo PDF
      doc.save("relatorio_estilizado.pdf");
    } else if (format === "excel") {
      const ws = XLSX.utils.json_to_sheet(
        selectedItems.map((item) => ({
          Nome: item.artigoCode,
          Data: item.data_alteracao,
          "Criado Por": item.nome,
          Categoria: item.tipo_alteracao,
        }))
      );

      // Melhorando a estética do Excel com estilos básicos
      const wscols = [
        { wch: 25 }, // Largura das colunas
        { wch: 15 },
        { wch: 20 },
        { wch: 20 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Relatórios");

      // Aplicando largura de colunas
      ws["!cols"] = wscols;

      // Adicionando um rodapé com "Impresso por" e data
      const footer = [
        ["Impresso por:", localStorage.getItem("usuarioNome") || "Admin"],
        ["Data de Geração:", new Date().toLocaleDateString()],
      ];
      const footerStartRow = selectedItems.length + 3; // Começar após os dados
      XLSX.utils.sheet_add_aoa(ws, footer, {
        origin: { r: footerStartRow, c: 0 },
      });

      // Salvando o arquivo Excel
      XLSX.writeFile(wb, "relatorios_estilizado.xlsx");
    }
  };

  const dataColumn = [
    { tipo: "Total de Vendas", quantidade: 100 },
    { tipo: "Total de Compras", quantidade: 70 },
  ];
  console.log(dataTotal?.totalEntrada);
  const dataPie = [
    { tipo: "Total De Vendas", quantidade: dataTotal?.totalSaida },
    { tipo: "ToTal de Compras", quantidade: dataTotal?.totalEntrada },
  ];

  const columnConfig = {
    data: dataColumn,
    xField: "tipo",
    yField: "quantidade",
    label: {
      position: "center", // Corrected from 'middle' to 'center'
      style: {
        fill: "#FFFFFF",
        opacity: 0.6,
      },
    },
    color: "#3BA0E9",
  };

  const pieConfig = {
    data: dataPie,
    angleField: "quantidade", // Verifique se o campo 'angleField' está mapeado corretamente
    colorField: "tipo",
    radius: 1,
    label: {
      type: "outer", // Corrigido para 'outer' em vez de 'shape.outer'
      content: "{name} {percentage}",
    },
    interactions: [
      {
        type: "element-active",
      },
    ],
  };

  const columns = [
    {
      title: "Artigo Movimentado",
      dataIndex: "artigoCode",
      key: "artigoCode",
      render: (text: string, record: ReportData) => (
        <a
          onClick={() => {
            setSelectedReport(record);
            setDrawerVisible(true);
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: "Quant",
      dataIndex: "quantidade_alterada",
      key: "quantidade_alterada",
    },
    {
      title: "Data",
      dataIndex: "data_alteracao",
      key: "data_alteracao",
    },
    {
      title: "Por",
      dataIndex: "nome",
      key: "nome",
    },
    {
      title: "Tipo de Movimento",
      dataIndex: "tipo_alteracao",
      key: "tipo_alteracao",
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => {
      setSelectedRowKeys(keys);
    },
  };

  return (
    <ErpLayout>
      <Layout style={{ padding: "24px" }}>
        <div className=" flex gap-5">
          <Content
            style={{
              background: "#fff",
              padding: "24px",
              borderRadius: "8px",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
            }}
          >
            <Title level={3}>Relatórios</Title>
            <Space
              direction="vertical"
              style={{ width: "100%", marginBottom: "16px" }}
            >
              <Space>
                <RangePicker
                  format="YYYY-MM-DD"
                  onChange={(dates) =>
                    setFilters({ ...filters, dateRange: dates })
                  }
                />
                <Select
                  placeholder="Categoria"
                  style={{ width: 200 }}
                  onChange={(value) =>
                    setFilters({ ...filters, category: value })
                  }
                  allowClear
                >
                  {categories.map((category) => (
                    <Select.Option key={category} value={category}>
                      {category}
                    </Select.Option>
                  ))}
                </Select>

                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => loadData(companyId || 0)}
                >
                  Atualizar
                </Button>
              </Space>
              <Space>
                <Button
                  icon={<FilePdfOutlined />}
                  onClick={() => handleExport("pdf")}
                  disabled={selectedRowKeys.length === 0}
                >
                  Exportar PDF
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  onClick={() => handleExport("excel")}
                  disabled={selectedRowKeys.length === 0}
                >
                  Exportar Excel
                </Button>
              </Space>
            </Space>

            {loading ? (
              <Spin
                size="large"
                style={{ display: "block", marginTop: "20px" }}
              />
            ) : (
              <Table
                rowSelection={{
                  type: "checkbox", // Isso garante que o usuário possa selecionar múltiplas linhas
                  selectedRowKeys, // As chaves das linhas selecionadas
                  onChange: (keys: React.Key[]) => {
                    setSelectedRowKeys(keys); // Atualiza as chaves selecionadas
                  },
                }}
                columns={columns} // Suas colunas de tabela
                dataSource={applyFilters()} // Os dados filtrados que serão exibidos na tabela
                rowKey="key" // Certifique-se de que cada linha tenha uma chave única
                loading={loading} // Indica se os dados ainda estão sendo carregados
              />
            )}
          </Content>
          <Drawer
            title="Detalhes do Relatório"
            placement="right"
            onClose={() => setDrawerVisible(false)}
            visible={drawerVisible}
            width={400}
          >
            {selectedReport && (
              <Descriptions bordered column={1}>
                <Descriptions.Item label="Nome">
                  {selectedReport.nome}
                </Descriptions.Item>
                <Descriptions.Item label="Data">
                  {selectedReport.data_alteracao}
                </Descriptions.Item>
                <Descriptions.Item label="Criado Por">
                  {selectedReport.nome}
                </Descriptions.Item>
                <Descriptions.Item label="Categoria">
                  {selectedReport.tipo_alteracao}
                </Descriptions.Item>
                <Descriptions.Item label="Detalhes">
                  {selectedReport.details}
                </Descriptions.Item>
              </Descriptions>
            )}
          </Drawer>
          <Card
            style={{
              background: "#fff",
              padding: "24px",
              borderRadius: "8px",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div style={{ marginTop: 20 }}>
              <Title level={4}>Relatório Total</Title>
              <Space
                direction="vertical"
                size="large"
                style={{ width: "100%" }}
              >
                <div className=" hidden">
                  <Title level={5}>Distribuição por Categoria (Barras)</Title>
                  <Column {...columnConfig} />
                </div>
                <div>
                  <Title level={5}>Distribuição por Categoria</Title>
                  <Pie {...pieConfig} />
                </div>
              </Space>
            </div>
          </Card>
        </div>
      </Layout>
    </ErpLayout>
  );
}
