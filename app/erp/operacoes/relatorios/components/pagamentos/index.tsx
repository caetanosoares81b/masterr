import { useState, useEffect } from "react";
import { Table, Space, Input, DatePicker, Select, Button, Tag, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { Empresa } from "../dispesas";
import { Pagamentos } from "../../../pagamentos/components/types";
import { decode } from "jsonwebtoken";

const { RangePicker } = DatePicker;

interface Payment {
  emissionDate: string | number | Date;
  supplierName: any;
  pagamentos: Pagamentos[];
  id: number;
  nome: string;
  emission_date: string;
  total: number;
  forma_pagamento: string;
  status: string; // Novo campo para o status do pagamento
}
interface DecodedToken {
  plano: any;
  empresa: any
  id: string;
  empresa_id: string;
}
const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

export default function RelatorioRecebimentos() {
  const [paymentsData, setPaymentsData] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
   const [company, setCompany] = useState<Empresa>();
    const[companyId, setCompanyId]=useState<any>()
  
    useEffect(() => {
      const token = localStorage.getItem("user");

      if (token ) {
          try {
              const decodedUser: DecodedToken | null = decode(token) as DecodedToken;
              if (decodedUser && decodedUser.empresa_id) {

                  setCompanyId(decodedUser.empresa_id);
                  setCompany(decodedUser.empresa);
                  fetchRecebimentos(decodedUser.empresa_id);
              } else {
                  console.error("Erro ao decodificar o token: estrutura do token invalida");
              }
          } catch (error) {
              console.error("Erro ao decodificar o token:", error);
          }
      }


  }, []);




  
      useEffect(() => {
            const token = localStorage.getItem("user");
             const companyData = localStorage.getItem("companyData");
            if (token ) {
              try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
                if (!decodedUser.plano) {
      
                  setCompanyId(decodedUser.empresa_id);
                  setCompany(decodedUser.empresa);
                  fetchRecebimentos(decodedUser.empresa_id);
                  return;
                
                }
                if(companyData){
                  
                  const companyDataJson = JSON.parse(companyData);
                  console.log("dados",companyDataJson)
                  console.log(companyDataJson)
      
                  setCompanyId(companyDataJson.id);
                  setCompany(companyDataJson);
                  fetchRecebimentos(companyDataJson.id);
                  return;
                }
                
              } catch (error) {
                console.error("Erro ao decodificar o token:", error);
              }
            }
        
        
          }, []);
  const [filters, setFilters] = useState<{
    nome: string;
    status: string;
    datas: (Dayjs | null)[] | null;
  }>({
    nome: "",
    status: "",
    datas: null,
  });

  const fetchRecebimentos = async (companyId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/compraItemPagamento/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });

      const rawData = await response.json();
      console.log(rawData)
      if (Array.isArray(rawData.purchasesWithPayments)) {
          // Filter to show only documents of type "Factura"
          const facturaOnly = rawData.purchasesWithPayments.filter(
              (item: any) => item.documentType === "Factura"
          );
          setPaymentsData(facturaOnly);
          setFilteredPayments(facturaOnly);
      } else {
        console.error("Erro nos dados recebidos:", rawData);
        setPaymentsData([]);
        setFilteredPayments([]);
      }
    } catch (error) {
      console.error("Erro ao buscar recebimentos:", error);
      setPaymentsData([]);
      setFilteredPayments([]);
    } finally {
      setLoading(false);
    }
  };

 

  const handleFilter = () => {
    let filtered = [...paymentsData];

    if (filters.nome) {
      filtered = filtered.filter((payment) =>
        (payment.supplierName?.toLowerCase() || '').includes(filters.nome.toLowerCase())
      );
    }

    if (filters.status) {
      filtered = filtered.filter((payment) => getPaymentStatus(payment) === filters.status);
    }

    if (filters.datas && filters.datas[0] && filters.datas[1]) {
      const [startDate, endDate] = filters.datas;
      filtered = filtered.filter((payment) => {
        const paymentDate = new Date(payment.emission_date);
        return paymentDate >= startDate.toDate() && paymentDate <= endDate.toDate();
      });
    }

    setFilteredPayments(filtered);
  };

  const formatDate = (dateString: string | number | Date) => {
    if (!dateString) return "Data inválida"; // Retorna uma mensagem padrão para valores nulos ou indefinidos
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Data inválida"; // Verifica se a data é válida
  
    return new Intl.DateTimeFormat("pt-PT").format(date);
    };
  
  
  const formatCurrency = (amount: any) => {
      return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'MZN' }).format(amount);
  };
  
  
  const handlePrintAll = () => {
      const doc = new jsPDF();
      const margin = 15; // Adjusted margin to match handleExportPDF
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
  
      // Configurações de estilo com fonte tamanho 8
      const titleFontSize = 8;
      const headerFontSize = 8;
      const textFontSize = 8;
      const rowHeight = 8;
  
      // Error handling: Ensure company data is present
      if (!company) {
          console.error("Company data is missing, cannot generate report.");
          return;
      }
  
      // Informações da empresa (lado esquerdo)
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.text(`${company.descricao}`, margin, margin + 8);
  
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(`Nuit: ${company.nuit || "N/A"}`, margin, margin + 13);
      doc.text(`${company.provincia, "/", company.bairro || "N/A"}`, margin, margin + 18);
      doc.text(`${company.provincia}`, margin, margin + 23);
      doc.text(`Tel: ${company.numero}`, margin, margin + 28);
      doc.text(`Email: ${company.email}`, margin, margin + 33);
  
      // Data de emissão (lado direito)
      const currentDate = new Date().toLocaleDateString("pt-PT");
      doc.text(`Data de Emissão: ${currentDate}`, pageWidth - margin - 25, margin + 17);
  
      // Linha separadora abaixo do cabeçalho
      doc.setLineWidth(0.5);
      doc.line(margin, margin + 40, pageWidth - margin, margin + 40);
  
      // Título do documento com um toque de azul e um pequeno espaço no topo
      doc.setFontSize(titleFontSize);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 255); // Define a cor azul para o título
      doc.text("RELATÓRIO DE RECEBIMENTOS", pageWidth / 2, margin + 45, { align: "center" });
      doc.setTextColor(0, 0, 0); // Reseta a cor para preto para os textos subsequentes
  
        // Cabeçalhos da tabela (posição ajustada para compensar o título)
        let yPosition = margin + 55; // posição logo após o título
        doc.setFillColor(173, 216, 230); // Azul claro para o fundo do cabeçalho
        doc.rect(margin, yPosition, pageWidth - 2 * margin, rowHeight, "F");
  
        doc.setFontSize(headerFontSize);
        doc.setFont("helvetica", "bold");
        doc.text("Nome", margin + 3, yPosition + 6);
        doc.text("Data de Emissão", margin + 60, yPosition + 6);
        doc.text("Total", margin + 95, yPosition + 6);
        doc.text("Status", margin + 130, yPosition + 6);
  
        // Conteúdo da tabela
        yPosition += rowHeight;
        doc.setFontSize(textFontSize);
        doc.setFont("helvetica", "normal");
  
        let totalValue = 0;
  
        // Error handling: Ensure filteredPayments is present and is an array
        if (!filteredPayments || !Array.isArray(filteredPayments)) {
            console.error("No payments data to process, cannot generate report.");
            doc.text("No payments data available.", margin, yPosition + 10); // Print a message if there is no data.
        } else {
  
            filteredPayments.forEach((payment:any, index) => {
                if (yPosition > pageHeight - 60) {
                    doc.addPage();
                    yPosition = margin + 20;
                }
  
                // Aplica uma cor de fundo com leve variação para linhas pares
                if (index % 2 === 0) {
                    doc.setFillColor(240, 248, 255); // Azul muito claro (AliceBlue)
                } else {
                    doc.setFillColor(255, 255, 255); // Branco para linhas ímpares
                }
                doc.rect(margin, yPosition, pageWidth - 2 * margin, rowHeight, "F");
  
                // Dados do pagamento (Null checks)
                doc.text(payment.supplierName ? payment.supplierName : "", margin + 3, yPosition + 6);
                doc.text(payment.emissionDate ? formatDate(payment.emissionDate) : "", margin + 60, yPosition + 6);
                doc.text(payment.total ? formatCurrency(parseFloat(payment.total)) : "", margin + 95, yPosition + 6);
                doc.text(payment.status || "", margin + 130, yPosition + 6);
               
                if(payment.total) {
                  totalValue += parseFloat(payment.total);
                }
                yPosition += rowHeight;
            });
  
        }
            // Totais
            yPosition += 5;
            doc.setLineWidth(0.5);
            doc.line(margin, yPosition, pageWidth - margin, yPosition);
  
            doc.setFont("helvetica", "bold");
            doc.text("Total:", pageWidth - margin - 70, yPosition + 10);
            doc.text(formatCurrency(totalValue), pageWidth - margin - 30, yPosition + 10);
  
          // Rodapé
          doc.setFontSize(8);
          doc.setFont("helvetica", "normal");
          doc.text("Processado por computador", margin, pageHeight - 15);
          doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);
  
      // Salva o PDF
      doc.save("relatorio_recebimentos.pdf");
  };
  
  const handleExportExcel = () => {
    const excelData = filteredPayments.map((payment) => ({
      Nome: payment.nome,
      "Data de Emissão": payment.emission_date,
      Total: `MZN ${payment.total}`,
      "Forma de Pagamento": payment.forma_pagamento,
      Status: payment.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Recebimentos");
    XLSX.writeFile(workbook, "relatorio-recebimentos.xlsx");
  };

  const getPaymentStatus = (payment: Payment): string => {
    const total = Number(payment.total) || 0;
    const pagosAmount = Array.isArray(payment.pagamentos)
        ? payment.pagamentos.reduce((acc, pagamento: any) => acc + parseFloat(pagamento.valor), 0)
        : 0;
    return pagosAmount >= total ? "Pago" : "Pendente";
};

  const columns: ColumnsType<Payment> = [
    { title: "Fornecedor", dataIndex: "supplierName", key: "supplierName" },
    { title: "Data de Emissão", dataIndex: "emissionDate", key: "emissionDate" },
    { title: "Total", dataIndex: "total", key: "total", render: (value) => `MZN ${value}` },
    { title: "Documento", dataIndex: "documentType", key: "documentType" },
    {
      title: "Status",
      key: "status",
      render: (_, record) => {
        const status = getPaymentStatus(record);
        const color = status === "Pago" ? "green" : "red";
        return <Tag color={color}>{status}</Tag>;
      },
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
        <Input
          placeholder="Filtrar por nome"
          value={filters.nome}
          onChange={(e) => setFilters((prev) => ({ ...prev, nome: e.target.value }))}
          style={{width:300}}
        />
        <Select
          placeholder="Filtrar por status"
          value={filters.status}
          onChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
          style={{ width: 200 }}
        >
          <Select.Option value="">Todos</Select.Option>
          <Select.Option value="Pago">Pago</Select.Option>
          <Select.Option value="Pendente">Pendente</Select.Option>
        </Select>
        <RangePicker
          onChange={(dates) => setFilters((prev) => ({ ...prev, datas: dates }))}
        />
        <Button type="primary" onClick={handleFilter}>
          Filtrar
        </Button>
        <Button
          onClick={() => setFilters({ nome: "", status: "", datas: null })}
        >
          Limpar Filtros
        </Button>
        <Button type="primary" onClick={handleExportExcel}>
          Exportar Excel
        </Button>
        <Button type="primary" onClick={handlePrintAll}>
          Exportar PDF
        </Button>
      </div>
      <Table
        dataSource={filteredPayments}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 5 }}
        loading={loading}
        locale={{ emptyText: "Nenhum recebimento encontrado" }}
      />
    </div>
  );
}
