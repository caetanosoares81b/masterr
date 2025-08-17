"use client";

import { useState, useEffect } from "react";
import { Table, Space, Input, DatePicker, Select, Button, Modal, Form, InputNumber } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";
import jsPDF from "jspdf";
import { write, utils } from "xlsx";
import { Empresa } from "./dispesas";
import { decode } from "jsonwebtoken";

const { RangePicker } = DatePicker;

interface SaleItem {
  id: number;
  descricao: string;
  quantity: string;
}

interface Sale {
  provincia: any;
  id: number;
  nome: string;
  emission_date: string;
  total: string;
  forma_pagamento: string;
  document_type: string;
  items: SaleItem[];    
    document_number:number;
}

interface DecodedToken {
  isAdmin: any;
  plano: any;
  empresa: any
  id: string;
  empresa_id: string;
}
const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

export default function Vendas() {
  const [salesData, setSalesData] = useState<Sale[]>([]);
  const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentSale, setCurrentSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(false);
  const [company, setCompany] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();

  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin===false) {

          setCompanyId(decodedUser.empresa_id);
          setCompany(decodedUser.empresa);
          fetchVendas(decodedUser.empresa_id);

          return;

        }
        if (companyData) {

          const companyDataJson = JSON.parse(companyData);
          console.log("dados", companyDataJson)


          setCompanyId(companyDataJson.id);
          setCompany(companyDataJson);
          fetchVendas(companyDataJson.id);


          return;
        }

      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }


  }, []);

  const [filters, setFilters] = useState<{
    cliente: string;
    document_type: string[];
    datas: (Dayjs | null)[] | null;
  }>({
    cliente: "",
    document_type: [],
    datas: null,
  });

  const fetchVendas = async (companyId: string) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/vendas/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });

            const rawData = await response.json();
            console.log(rawData);
            if (rawData && rawData.salesWithItems) {
                const groupedSales = rawData.salesWithItems.reduce((acc: { [key: number]: Sale }, sale: Sale) => {
                    if (!acc[sale.id]) {
                        acc[sale.id] = { ...sale, total: parseFloat(sale.total).toFixed(2) };
                    } else {
                        acc[sale.id].total = (parseFloat(acc[sale.id].total) + parseFloat(sale.total)).toFixed(2);

                        if (sale.nome) {
                            acc[sale.id].nome = sale.nome;
                        }
                        if (sale.provincia) {
                            acc[sale.id].provincia = sale.provincia;
                        }
                        if (sale.document_number) {
                            acc[sale.id].document_number = sale.document_number;
                        }
                    }
                    return acc;
                }, {});

                  const sales = Object.values(groupedSales) as Sale[];  // type assertion aqui
                  setSalesData(sales);
                 setFilteredSales(sales);

            } else {
                console.error("salesWithItems não é um array:", rawData);
                setSalesData([]);
                setFilteredSales([]);
            }
        } catch (error) {
            console.error("Erro ao buscar vendas:", error);
            setSalesData([]);
            setFilteredSales([]);
        } finally {
            setLoading(false);
        }
    };

  const handleFilter = () => {
    let filtered = [...salesData];

    if (filters.cliente) {
      filtered = filtered.filter((sale) =>
        sale.nome.toLowerCase().includes(filters.cliente.toLowerCase())
      );
    }

    if (filters.document_type.length > 0) {
      const selectedTypes = filters.document_type.map((type) =>
        type.trim().toLowerCase()
      );
      filtered = filtered.filter((sale) =>
        selectedTypes.includes(sale.document_type.trim().toLowerCase())
      );
    }

    if (filters.datas && filters.datas[0] && filters.datas[1]) {
      const [startDate, endDate] = filters.datas;
      filtered = filtered.filter((sale) => {
        const saleDate = new Date(sale.emission_date);
        return saleDate >= startDate.toDate() && saleDate <= endDate.toDate();
      });
    }

    setFilteredSales(filtered);
  };

  const handleEdit = (sale: Sale) => {
    setCurrentSale(sale);
    setIsEditing(true);
  };

  const handleEditSubmit = (values: any) => {
    setFilteredSales((prev) =>
      prev.map((sale) => (sale.id === currentSale?.id ? { ...sale, ...values } : sale))
    );
    setIsEditing(false);
    setCurrentSale(null);
  };


  const exportToExcel = () => {
    // Dados para exportação (filteredSales)
    const data = filteredSales;

    // Definir estilo para as células
    const headerStyle = {
      font: { bold: true, size: 14 },
      alignment: { horizontal: "center", vertical: "center" },
      fill: { patternType: "solid", fgColor: { rgb: "A9D08E" } },
      border: { top: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" }, bottom: { style: "thin" } }
    };

    const cellStyle = {
      font: { size: 12 },
      alignment: { horizontal: "left", vertical: "center" },
      border: { top: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" }, bottom: { style: "thin" } }
    };

    // Criar a planilha
    const ws = utils.json_to_sheet(data, { header: ["nome", "emission_date", "total", "forma_pagamento", "document_type"] });

    // Estilizar o cabeçalho
    const range = { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }; // Range de células para o cabeçalho
    ws["!rows"] = [{ hpx: 30 }]; // Definir a altura das linhas
    ws["!cols"] = [
      { wpx: 200 }, // Largura da coluna 1
      { wpx: 150 }, // Largura da coluna 2
      { wpx: 100 }, // Largura da coluna 3
      { wpx: 150 }, // Largura da coluna 4
      { wpx: 180 }, // Largura da coluna 5
    ];

    // Aplique o estilo ao cabeçalho
    for (let col = 0; col < 5; col++) {
      const cell = ws[`${String.fromCharCode(65 + col)}1`]; // A1, B1, C1...
      if (cell) {
        cell.s = headerStyle;
      }
    }

    // Estilizar as células dos dados
    for (let row = 1; row <= data.length; row++) {
      for (let col = 0; col < 5; col++) {
        const cell = ws[`${String.fromCharCode(65 + col)}${row + 1}`]; // A2, B2, C2...
        if (cell) {
          cell.s = cellStyle;
        }
      }
    }

    // Criar o arquivo Excel
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Vendas");

    // Gerar o arquivo binário
    const buffer = write(wb, { bookType: "xlsx", type: "array" });

    // Criar o Blob para o arquivo
    const file = new Blob([buffer], { type: "application/octet-stream" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "vendas.xlsx"; // Nome do arquivo
    link.click();
  };
 // Função para formatar a data
const formatDate = (dateString: string | number | Date) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR').format(date);
};

// Função para formatar valor monetário
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'MZM' }).format(value);
};

const exportToPDF = () => {
  const doc = new jsPDF();
  const margin = 15;
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;

  const titleFontSize = 10;
  const headerFontSize = 8;
  const textFontSize = 8;
  const rowHeight = 8;
  const currentDate = new Date().toLocaleDateString("pt-PT");
  // Cabeçalho: Nome da empresa e informações de contato
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`${company?.descricao}`, margin, margin + 10);
  doc.text(`${company?.provincia}`, margin, margin + 15);
  doc.text(`Telefone: ${company?.numero}`, margin, margin + 20);
  doc.text(`Email: ${company?.email}`, margin, margin + 25);

  // Título do Relatório em azul
  doc.setFontSize(titleFontSize);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 0, 255);
  doc.text("Relatório de Vendas", margin, margin + 40);
  doc.setTextColor(0, 0, 0);

  // Linha de separação
  doc.setLineWidth(0.3);
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, margin + 45, pageWidth - margin, margin + 45);

  // Cabeçalhos de Tabela
  let yPosition = margin + 50;
  doc.setFillColor(173, 216, 230);
  doc.rect(margin, yPosition, 180, rowHeight, 'F');

  doc.setFontSize(headerFontSize);
  doc.setFont("helvetica", "bold");
  doc.text("Nº Doc.", margin + 5, yPosition + 7);
  doc.text("Cliente", margin + 25, yPosition + 7);
  doc.text("Data de Emissão", margin + 60, yPosition + 7);
  doc.text("Total", margin + 100, yPosition + 7);
  doc.text("F. Pagamento", margin + 130, yPosition + 7);
  doc.text("Doc.", margin + 165, yPosition + 7);

  // Linha abaixo do cabeçalho
  yPosition += rowHeight;
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  // Corpo da Tabela
  doc.setFontSize(textFontSize);
  doc.setFont("helvetica", "normal");

  filteredSales.forEach((sale, index) => {
    const isEvenRow = index % 2 === 0;
    doc.setFillColor(isEvenRow ? 240 : 255, 248, 255);
    doc.rect(margin, yPosition, 180, rowHeight, 'F');

    doc.setTextColor(0, 0, 0);
    doc.text(String(sale.document_number), margin + 5, yPosition + 7);
    doc.text(sale.nome, margin + 25, yPosition + 7);
    doc.text(formatDate(sale.emission_date), margin + 60, yPosition + 7);
    doc.text(formatCurrency(parseFloat(sale.total)), margin + 100, yPosition + 7);
    doc.text(sale.forma_pagamento || "N/A", margin + 130, yPosition + 7);
    doc.text(sale.document_type || "N/A", margin + 165, yPosition + 7);

    yPosition += rowHeight;
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
  });
  doc.setFontSize(textFontSize);
  doc.setFont("helvetica", "italic");
  const totalSalesValue = filteredSales.reduce((acc, sale) => acc + parseFloat(sale.total), 0);
  doc.text("Total:", pageWidth - margin - 70, yPosition + 10);
  doc.text(formatCurrency(totalSalesValue), pageWidth - margin - 30, yPosition + 10);
  // Rodapé
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("Processado por computador", margin, pageHeight - 15);
  doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);
  
  doc.save("relatorio_vendas_completo.pdf");
};



  const columns: ColumnsType<Sale> = [
    { title: "Nº Doc.", dataIndex: "document_number", key: "document_number" },
    { title: "Cliente", dataIndex: "nome", key: "nome" },
    { title: "Data de Emissão", dataIndex: "emission_date", key: "emission_date" },
    { title: "Total", dataIndex: "total", key: "total" },
    { title: "Doc.", dataIndex: "document_type", key: "document_type" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
        <Input
          placeholder="Filtrar por cliente"
          value={filters.cliente}
          onChange={(e) => setFilters((prev) => ({ ...prev, cliente: e.target.value }))}
          style={{width:300}}
        />
        <Select
          mode="multiple"
          placeholder="Filtrar por tipo de documento"
          value={filters.document_type}
          onChange={(value: string[]) =>
            setFilters((prev) => ({ ...prev, document_type: value }))
          }
          style={{ width: 200 }}
        >
          <Select.Option value="Proforma">Proforma</Select.Option>
          <Select.Option value="Factura">Factura</Select.Option>
          <Select.Option value="VD">VD</Select.Option>
          <Select.Option value="Factura/VD">Factura/Recibo</Select.Option>
          <Select.Option value="Guia de Marcha">Guia de Marcha</Select.Option>
          <Select.Option value="Nota de Credito">Nota de Credito</Select.Option>
          <Select.Option value="Nota de Debito">Nota de Debito</Select.Option>
          <Select.Option value="Encomenda">Encomenda</Select.Option>
        </Select>
        <RangePicker
          onChange={(dates) => setFilters((prev) => ({ ...prev, datas: dates }))}
        />
        <Button type="primary" onClick={handleFilter}>
          Filtrar
        </Button>
        <Button
          onClick={() =>
            setFilters({ cliente: "", document_type: [], datas: null })
          }
        >
          Limpar Filtros
        </Button>
        <Button onClick={exportToExcel} type="primary">
          Exportar para Excel
        </Button>
        <Button onClick={exportToPDF} type="primary">
          Exportar para PDF
        </Button>
      </div>
      <Table
        dataSource={filteredSales}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 5 }}
        loading={loading}
        locale={{ emptyText: "Nenhuma venda encontrada" }}
      />
      <Modal
        title="Editar Venda"
        visible={isEditing}
        onCancel={() => setIsEditing(false)}
        footer={null}
      >
        <Form
          initialValues={currentSale || undefined}
          onFinish={handleEditSubmit}
          layout="vertical"
        >
          <Form.Item
            name="nome"
            label="Cliente"
            rules={[{ required: true, message: "O nome do cliente é obrigatório" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="total"
            label="Total"
            rules={[{ required: true, message: "O total é obrigatório" }]}
          >
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="forma_pagamento" label="Forma de Pagamento">
            <Select>
              <Select.Option value="Cartão">Cartão</Select.Option>
              <Select.Option value="Transferência">Transferência</Select.Option>
              <Select.Option value="Dinheiro">Dinheiro</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="document_type" label="Tipo de Documento">
            <Select>
              <Select.Option value="Fatura">Fatura</Select.Option>
              <Select.Option value="Recibo">Recibo</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Salvar
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}