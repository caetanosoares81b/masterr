import React, { useState, useEffect } from "react";
import { Table, Space, Input, DatePicker, Select, Button, Modal, Form, InputNumber, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { handlePrint } from "./printer";
import { Empresa } from "./dispesas";
import { decode } from "jsonwebtoken";

const { RangePicker } = DatePicker;

interface SaleItem {
    id: number;
    descricao: string;
    quantity: string;
}

interface Sale {
    id: number;
    supplierName: string;
    emissionDate: string;
    total: string;
    tipo_pagamento: string;
    documentType: string;
    items: SaleItem[];
}

interface DecodedToken {
    plano: any;
    empresa: any
    id: string;
    empresa_id: string;
}

// Altere a interface Filters:
interface Filters {
    cliente: string;
    documentType: string[]; // Alterado para array
    datas: (Dayjs | null)[] | null;
}
const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

export default function RelatorioCompra() {
    const [salesData, setSalesData] = useState<Sale[]>([]);
    const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [currentSale, setCurrentSale] = useState<Sale | null>(null);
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
                    fetcgCompras(decodedUser.empresa_id);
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
                        fetcgCompras(decodedUser.empresa_id);
                      
                        return;
                      
                      }
                      if(companyData){
                        
                        const companyDataJson = JSON.parse(companyData);
                        console.log("dados",companyDataJson)
                        console.log(companyDataJson)
            
                       
                        setCompanyId(companyDataJson.id);
                        setCompany(companyDataJson);
                        fetcgCompras(companyDataJson.id);
              
          
                        return;
                      }
                      
                    } catch (error) {
                      console.error("Erro ao decodificar o token:", error);
                    }
                  }
              
              
                }, []);
    

    // Altere o estado inicial dos filtros:
    const [filters, setFilters] = useState<Filters>({
        cliente: "",
        documentType: [],
        datas: null,
    });

    const formatDate = (dateString: string | number | Date): string => {
        try {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat('pt-BR').format(date);
        } catch (error) {
            console.error("Erro ao formatar a data:", dateString, error);
            return "";
        }
    };

    const fetcgCompras = async (companyId: string) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/getcompras/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });

            if (!response.ok) {
                throw new Error("Erro ao buscar vendas: " + response.statusText);
            }
            const rawData = await response.json();

            if (Array.isArray(rawData.purchasesWithDetails)) {
                const sales = rawData.purchasesWithDetails;
                setSalesData(sales);
                setFilteredSales(sales);
            } else {
                console.error("purchasesWithDetails não é um array:", rawData);
                setSalesData([]);
                setFilteredSales([]);
            }
        } catch (error) {
            console.error("Erro ao buscar vendas:", error);
            message.error("Erro ao buscar vendas.");
            setSalesData([]);
            setFilteredSales([]);
        } finally {
            setLoading(false);
        }
    };


    // No handleFilter, altere a verificação do documentType:
    const handleFilter = () => {
        let filtered = [...salesData];

        if (filters.cliente) {
            filtered = filtered.filter((sale) =>
                sale.supplierName?.toLowerCase().includes(filters.cliente.toLowerCase())
            );
        }

        // Se houver seleção e não estiver selecionado "Todos" (valor vazio), aplica o filtro
        if (filters.documentType.length > 0 && !filters.documentType.includes("")) {
            const selectedTypes = filters.documentType.map(type => type.trim().toLowerCase());
            filtered = filtered.filter((sale) =>
                selectedTypes.includes(sale.documentType.trim().toLowerCase())
            );
        }

        if (filters.datas && filters.datas[0] && filters.datas[1]) {
            const [startDate, endDate] = filters.datas;
            filtered = filtered.filter((sale) => {
                const saleDate = new Date(sale.emissionDate);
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


  const handleExportExcel = () => {
    const data = filteredSales.map(sale => ({
        Fornecedor: sale.supplierName,
        'Data de Emissão': formatDate(sale.emissionDate),
        Total: sale.total,
        'Forma de Pagamento': sale.tipo_pagamento,
        'Tipo de Documento': sale.documentType
    }));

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
    const ws = XLSX.utils.json_to_sheet(data, {header: ["Fornecedor", "Data de Emissão", "Total", "Forma de Pagamento", "Tipo de Documento"]});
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
      for (let row = 1; row <= data.length; row++) {
            for (let col = 0; col < 5; col++) {
              const cell = ws[`${String.fromCharCode(65 + col)}${row + 1}`]; // A2, B2, C2...
              if (cell) {
                cell.s = cellStyle;
              }
            }
        }

    const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Vendas");
        XLSX.writeFile(wb, "vendas_report.xlsx");
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        const margin = 15;
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
    
        // Configurações de estilo com fonte tamanho 8
        const titleFontSize = 8;
        const headerFontSize = 8;
        const textFontSize = 8;
        const rowHeight = 8;
    
        // Informações da empresa (lado esquerdo)
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        doc.text(`${company?.descricao}`, margin, margin + 8);
    
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Nuit: ${company?.nuit || "N/A"}`, margin, margin + 13);
        doc.text(`${company?.provincia, "/", company?.bairro || "N/A"}`, margin, margin + 18);
        doc.text(`${company?.provincia}`, margin, margin + 23);
        doc.text(`Tel: ${company?.numero}`, margin, margin + 28);
        doc.text(`Email: ${company?.email}`, margin, margin + 33);
    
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
        doc.text("RELATÓRIO DE VENDAS", pageWidth / 2, margin + 45, { align: "center" });
        doc.setTextColor(0, 0, 0); // Reseta a cor para preto para os textos subsequentes
    
        // Cabeçalhos da tabela (posição ajustada para compensar o título)
        let yPosition = margin + 55; // posição logo após o título
        doc.setFillColor(173, 216, 230); // Azul claro para o fundo do cabeçalho
        doc.rect(margin, yPosition, pageWidth - 2 * margin, rowHeight, "F");
    
        doc.setFontSize(headerFontSize);
        doc.setFont("helvetica", "bold");
        doc.text("Cliente", margin + 3, yPosition + 6);
        doc.text("Data", margin + 60, yPosition + 6);
        doc.text("Total", margin + 95, yPosition + 6);
        doc.text("Pagamento", margin + 130, yPosition + 6);
        doc.text("Tipo Doc.", margin + 170, yPosition + 6);
    
        // Conteúdo da tabela
        yPosition += rowHeight;
        doc.setFontSize(textFontSize);
        doc.setFont("helvetica", "normal");
    
        let totalValue = 0;
    
        filteredSales.forEach((sale, index) => {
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
    
            doc.text(sale.supplierName?.substring(0, 30) || "", margin + 3, yPosition + 6);
            doc.text(formatDate(sale.emissionDate), margin + 60, yPosition + 6);
            doc.text(formatCurrency(parseFloat(sale.total)), margin + 95, yPosition + 6);
            doc.text(sale.tipo_pagamento || "", margin + 130, yPosition + 6);
            doc.text(sale.documentType || "", margin + 170, yPosition + 6);
    
            totalValue += parseFloat(sale.total);
            yPosition += rowHeight;
        });
    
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
    
        // Salvar o PDF
        doc.save("inventario_vendas.pdf");
    };
    
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-MZ', {
            style: 'currency',
            currency: 'MZN',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    };

    const columns: ColumnsType<Sale> = [
        { title: "Fornecedor", dataIndex: "supplierName", key: "supplierName" },
        { title: "Data de Emissão", dataIndex: "emissionDate", key: "emissionDate" },
        { title: "Total", dataIndex: "total", key: "total" },
        { title: "Forma de Pagamento", dataIndex: "tipo_pagamento", key: "tipo_pagamento" },
        { title: "Tipo de Documento", dataIndex: "documentType", key: "documentType" },

    ];

    return (
        <div>
            <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
                <Input
                    placeholder="Filtrar por cliente, artigos, ou fornecedores"
                    value={filters.cliente}
                   onChange={(e) => setFilters((prev) => ({ ...prev, cliente: e.target.value }))}
                    style={{width:300}}
                />

                {/* Na parte do Select para filtrar por documento, adicione o "mode" multiple: */}
                <Select
                    mode="multiple"
                    placeholder="Filtrar por tipo de documento"
                    value={filters.documentType}
                    onChange={(value: string[]) => setFilters((prev) => ({ ...prev, documentType: value }))}
                    style={{ width: 200 }}
                >
                    <Select.Option value="">Todos</Select.Option>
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
                <Button type="primary" onClick={handleFilter} loading={loading}>
                  Filtrar
                </Button>
                <Button
                    onClick={() =>
                        setFilters({ cliente: "", documentType: [], datas: null })
                    }
                >
                    Limpar Filtros
                </Button>
               <Button type="primary" onClick={handleExportExcel} loading={loading}>
                 Exportar Excel
             </Button>
             <Button type="primary" onClick={handleExportPDF} loading={loading}>
                 Exportar PDF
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
                        name="supplierName"
                        label="Cliente"
                        rules={[{ required: true, message: "O nome do fornecedor é obrigatório" }]}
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
                    <Form.Item name="tipo_pagamento" label="Forma de Pagamento">
                        <Select>
                            <Select.Option value="Cartão">Cartão</Select.Option>
                            <Select.Option value="Transferência">Transferência</Select.Option>
                            <Select.Option value="Dinheiro">Dinheiro</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="documentType" label="Tipo de Documento">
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