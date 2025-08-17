"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Table, Space, Input, DatePicker, Select, Button, message, Spin } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";
import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { decode } from "jsonwebtoken";

const { RangePicker } = DatePicker;

interface Sale {
    responsavel_nome: any;
    nome_projeto: any;
    outros_descricao: any;
  id: number;
  numero: number;
  codigo: string;
  descricao: string;
  categoria: string;
  valor: string;
  data: string;
  formaPagamento: string;
  ativo: number;
  user_id: number;
  company_id: number;
  created_at: string;
  updated_at: string | null;
    items: {
        id: number;
        codigo: string;
        descricao: string;
        categoria: string;
        valor: string;
        quantidade: number;
        data: string;
        formaPagamento: string;
        despesas_id: number;
         colaborador_id: number | null;
        nome_colaborador: string | null
    }[];
}


export interface Empresa {
  id: number;
  user_id: number;
  codigo: string;
  descricao: string;
  nuit: string;
  capitalSocial: string;
  email: string;
  morada: string;
  provincia: string;
  cidade: string;
  bairro: string;
  numero: string;
  logotipoUrl: string;
}

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

interface DecodedToken {
  plano: any;
  empresa: any
  id: string;
  empresa_id: string;
}

export default function Despesas() {
    const [salesData, setSalesData] = useState<Sale[]>([]);
    const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(false);
    const [company, setCompany] = useState<Empresa>();
    const [companyId, setCompanyId] = useState<any>();

    useEffect(() => {
        const token = localStorage.getItem("user");

        if (token) {
            try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
                if (decodedUser) {
                   
                    setCompanyId(decodedUser.empresa_id);
                    setCompany(decodedUser.empresa);
                    fetchDespesas(decodedUser.empresa_id);
                    setCompany(decodedUser.empresa);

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
                    fetchDespesas(decodedUser.empresa_id);
                  
                    return;
                  
                  }
                  if(companyData){
                    
                    const companyDataJson = JSON.parse(companyData);
                    console.log("dados",companyDataJson)
                    console.log(companyDataJson)
        
                   
                    setCompanyId(companyDataJson.id);
                    setCompany(companyDataJson);
                    fetchDespesas(companyDataJson.id);
          
      
                    return;
                  }
                  
                } catch (error) {
                  console.error("Erro ao decodificar o token:", error);
                }
              }
          
          
            }, []);

    
    const [filters, setFilters] = useState<{
        formaPagamento: string;
        datas: (Dayjs | null)[] | null;
         receptor: string;
          valorMin: number | null;
        valorMax: number | null;
        entidade: string;         // nova propriedade: "responsavel", "projeto" ou "outros"
        entidadeValor: string;    // texto de busca para a entidade
    }>({
        formaPagamento: "",
        datas: null,
         receptor: "",
         valorMin: null,
          valorMax: null,
          entidade: "",
          entidadeValor: "",
    });


   const fetchDespesas = async (companyId: string) => {
    setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/despesasporempresa/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });

           const rawData = await response.json();
            console.log("Dados recebidos:", rawData);
            if (rawData && rawData.despesas) {
               setSalesData(rawData.despesas);
                setFilteredSales(rawData.despesas)
            } else {
                console.error("Dados inválidos recebidos:", rawData);
                setSalesData([]);
                setFilteredSales([]);
            }
        } catch (error) {
            console.error("Erro ao buscar despesas:", error);
              setSalesData([]);
                setFilteredSales([]);
        } finally {
            setLoading(false);
        }
    };


    const handleFilter = () => {
        let filtered = [...salesData];

        // Removido o filtro por categoria

        if (filters.formaPagamento) {
            filtered = filtered.filter((sale) =>
                sale.items.some((item) => item.formaPagamento === filters.formaPagamento)
            );
        }

       if (filters.datas && filters.datas[0] && filters.datas[1]) {
          const [startDate, endDate] = filters.datas;
          filtered = filtered.filter((sale) => {
            return sale.items.some(item => {
                const saleDate = new Date(item.data);
             return saleDate >= startDate.toDate() && saleDate <= endDate.toDate();
          });
         });
        }
        if (filters.receptor && filters.receptor.trim() !== "") {
           filtered = filtered.filter((sale) =>
                sale.items.some((item) =>
                  item.nome_colaborador && item.nome_colaborador.toLowerCase().includes(filters.receptor.toLowerCase())
                )
            );
        }

        // 2. Novo filtro por entidade
        if (filters.entidade && filters.entidadeValor !== undefined) {
            if (filters.entidade === "responsavel") {
                filtered = filtered.filter(sale =>
                    sale.responsavel_nome &&
                    sale.responsavel_nome.trim() !== "" &&
                    (filters.entidadeValor.trim() === "" ||
                     sale.responsavel_nome.toLowerCase().includes(filters.entidadeValor.toLowerCase()))
                );
            } else if (filters.entidade === "projeto") {
                filtered = filtered.filter(sale =>
                    sale.nome_projeto &&
                    sale.nome_projeto.trim() !== "" &&
                    (filters.entidadeValor.trim() === "" ||
                     sale.nome_projeto.toLowerCase().includes(filters.entidadeValor.toLowerCase()))
                );
            } else if (filters.entidade === "outros") {
                filtered = filtered.filter(sale =>
                    sale.outros_descricao &&
                    sale.outros_descricao.trim() !== "" &&
                    (filters.entidadeValor.trim() === "" ||
                     sale.outros_descricao.toLowerCase().includes(filters.entidadeValor.toLowerCase()))
                );
            }
        }

        setFilteredSales(filtered);
    };
     const handleExcelExport = () => {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(filteredSales.flatMap(sale =>
            sale.items.map(item => ({
                DespesaId: sale.id,
                Numero: sale.numero,
                Ativo: sale.ativo,
                Codigo: item.codigo,
                Descricao: item.descricao,
                Categoria: item.categoria,
                Valor: item.valor,
                Quantidade: item.quantidade,
                Data: item.data,
                FormaPagamento: item.formaPagamento,
                Colaborador: item.nome_colaborador || null
            }))
        ));
        XLSX.utils.book_append_sheet(wb, ws, "Despesas");
        XLSX.writeFile(wb, "despesas.xlsx");
    };

   

    const formatDate = (dateString: string) => {
        if (!dateString) return "Data inválida"; // Retorna uma mensagem padrão para valores nulos ou indefinidos
    
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "Data inválida"; // Verifica se a data é válida
    
        return new Intl.DateTimeFormat("pt-PT").format(date);
      };
    
      const formatCurrency = (amount: any) => {
        return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'MZN' }).format(amount);
      }
      
      const exportToPDF = () => {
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
          doc.text("RELATÓRIO DE DESPESAS", pageWidth / 2, margin + 45, { align: "center" });
          doc.setTextColor(0, 0, 0); // Reseta a cor para preto para os textos subsequentes
    
          // Cabeçalhos da tabela (posição ajustada para compensar o título)
          let yPosition = margin + 55; // posição logo após o título
          doc.setFillColor(173, 216, 230); // Azul claro para o fundo do cabeçalho
          doc.rect(margin, yPosition, pageWidth - 2 * margin, rowHeight, "F");
    
          doc.setFontSize(headerFontSize);
          doc.setFont("helvetica", "bold");
            doc.text("Descrição", margin + 3, yPosition + 6);
            doc.text("Data de Emissão", margin + 60, yPosition + 6);
            doc.text("Valor", margin + 95, yPosition + 6);
            doc.text("Categoria", margin + 130, yPosition + 6);
            doc.text("Método de Pagamento", margin + 170, yPosition + 6);
    
            // Conteúdo da tabela
            yPosition += rowHeight;
            doc.setFontSize(textFontSize);
            doc.setFont("helvetica", "normal");
    
    
            let totalExpenses = 0;
    
            // Error handling: Ensure filteredSales is present and is an array
          if (!filteredSales || !Array.isArray(filteredSales)) {
                console.error("No expense data to process, cannot generate report.");
                doc.text("No expense data available.", margin, yPosition + 10); // Print a message if there is no data.
          }else {
                filteredSales.forEach((expense, index) => {
                    expense.items.forEach((item, itemIndex) => {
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
    
    
                        // Informações da despesa (Null checks)
                        doc.text(item.descricao || "", margin + 3, yPosition + 6);
                        doc.text(item.data ? formatDate(item.data): "", margin + 60, yPosition + 6);
                        doc.text(item.valor ? formatCurrency(parseFloat(item.valor)) : "", margin + 95, yPosition + 6);
                        doc.text(item.categoria || "", margin + 130, yPosition + 6);
                        doc.text(item.formaPagamento || "", margin + 170, yPosition + 6);
    
    
                         if (item.valor) {
                            totalExpenses += parseFloat(item.valor);
                       }
    
                    yPosition += rowHeight;
               });
            });
          }
    
            // Totais
            yPosition += 5;
            doc.setLineWidth(0.5);
            doc.line(margin, yPosition, pageWidth - margin, yPosition);
    
            doc.setFont("helvetica", "bold");
            doc.text("Total:", pageWidth - margin - 70, yPosition + 10);
            doc.text(formatCurrency(totalExpenses), pageWidth - margin - 30, yPosition + 10);
    
            // Rodapé
            doc.setFontSize(8);
            doc.setFont("helvetica", "normal");
            doc.text("Processado por computador", margin, pageHeight - 15);
            doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);
    
    
            // Sal var o PDF
            doc.save("relatorio_despesas_completo.pdf");
      };

    const columns: ColumnsType<Sale> = [
  {
    title: "Descrição",
    dataIndex: "descricao",
    key: "descricao",
    render: (_: any, record: Sale) => (
      record.items.map((item) => (
        <div key={item.id}>{item.descricao}</div>
      ))
    )
  },
  {
    title: "Entidade",
    key: "entidade",
    render: (_: any, record: Sale) => {
      let entityText = "-";
      if (record.nome_projeto && record.nome_projeto.trim() !== "") {
        entityText = `Projecto: ${record.nome_projeto}`;
      } else if (record.outros_descricao && record.outros_descricao.trim() !== "") {
        entityText = `Outros Projectos: ${record.outros_descricao}`;
      } else if (record.responsavel_nome && record.responsavel_nome.trim() !== "") {
        entityText = `Colaborador: ${record.responsavel_nome}`;
      }
      return record.items.map((item) => (
        <div key={item.id}>{entityText}</div>
      ));
    }
  },
  {
    title: "Valor",
    dataIndex: "valor",
    key: "valor",
    render: (_: any, record: Sale) => (
      record.items.map((item) => (
        <div key={item.id}>{formatCurrency(parseFloat(item.valor))}</div>
      ))
    )
  },
  {
    title: "Forma de Pagamento",
    dataIndex: "formaPagamento",
    key: "formaPagamento",
    render: (_: any, record: Sale) => (
      record.items.map((item) => (
        <div key={item.id}>{item.formaPagamento}</div>
      ))
    )
  },
  // Nova coluna "Tipo de entidade", substituindo "Colaborador"
  {
    title: "Tipo de entidade",
    key: "tipoEntidade",
    render: (_: any, record: Sale) => {
      let typeText = "-";
      if (record.nome_projeto && record.nome_projeto.trim() !== "") {
        typeText = `Projecto: ${record.nome_projeto}`;
      } else if (record.outros_descricao && record.outros_descricao.trim() !== "") {
        typeText = `Outros Projectos: ${record.outros_descricao}`;
      } else if (record.responsavel_nome && record.responsavel_nome.trim() !== "") {
        typeText = `Colaborador: ${record.responsavel_nome}`;
      }
      return record.items.map((item) => (
        <div key={item.id}>{typeText}</div>
      ));
    }
  },
];

    const entityOptions = useMemo(() => {
    if (filters.entidade === "responsavel") {
        return Array.from(
            new Set(salesData.map(sale => sale.responsavel_nome).filter(name => name && name.trim() !== ""))
        );
    } else if (filters.entidade === "projeto") {
        return Array.from(
            new Set(salesData.map(sale => sale.nome_projeto).filter(name => name && name.trim() !== ""))
        );
    } else if (filters.entidade === "outros") {
        return Array.from(
            new Set(salesData.map(sale => sale.outros_descricao).filter(desc => desc && desc.trim() !== ""))
        );
    }
    return [];
}, [filters.entidade, salesData]);

    return (
  <div>
    <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
      {/* Input receptor removido */}
      {/* Filtros por entidade */}
      <Select
        placeholder="Filtrar por Entidade"
        value={filters.entidade}
        onChange={(value) =>
          setFilters((prev) => ({ ...prev, entidade: value }))
        }
        style={{ width: 200 }}
      >
        <Select.Option value="">Todas</Select.Option>
        <Select.Option value="responsavel">Responsável</Select.Option>
        <Select.Option value="projeto">Projeto</Select.Option>
        <Select.Option value="outros">Outros</Select.Option>
      </Select>
      <Select
        placeholder="Selecione um valor"
        value={filters.entidadeValor}
        onChange={(value) =>
          setFilters((prev) => ({ ...prev, entidadeValor: value }))
        }
        style={{ width: 200 }}
      >
        {entityOptions.map((option) => (
          <Select.Option key={option} value={option}>
            {option}
          </Select.Option>
        ))}
      </Select>
      <Select
        placeholder="Filtrar por forma de pagamento"
        value={filters.formaPagamento}
        onChange={(value) =>
          setFilters((prev) => ({ ...prev, formaPagamento: value }))
        }
        style={{ width: 300 }}
      >
        <Select.Option value="">Todas</Select.Option>
        <Select.Option value="Cartão">Cartão</Select.Option>
        <Select.Option value="Transferência">Transferência</Select.Option>
        <Select.Option value="Dinheiro">Dinheiro</Select.Option>
      </Select>
      <RangePicker
        onChange={(dates) =>
          setFilters((prev) => ({ ...prev, datas: dates }))
        }
      />
      <Button type="primary" onClick={handleFilter}>
        Filtrar
      </Button>
      <Button
        onClick={() =>
          setFilters({
            formaPagamento: "",
            receptor: "", // Se desejar, também pode remover receptor do estado
            datas: null,
            valorMin: null,
            valorMax: null,
            entidade: "",
            entidadeValor: "",
          })
        }
      >
        Limpar Filtros
      </Button>
      <Button onClick={handleExcelExport} style={{ marginLeft: 10 }}>
        Exportar para Excel
      </Button>
      <Button onClick={exportToPDF} style={{ marginLeft: 10 }}>
        Exportar para PDF
      </Button>
    </div>
    <Table
      dataSource={filteredSales}
      columns={columns}
      rowKey="id"
      expandable={{
        expandedRowRender: (record) => (
          <ul style={{ margin: 0 }}>
            {record.items.map((item) => (
              <li key={item.id}>
                <span style={{ fontWeight: "bold" }}>
                  {item.descricao}
                </span>
                {` - ${item.categoria} - ${formatCurrency(
                  parseFloat(item.valor)
                )} - ${item.formaPagamento} - Colaborador: ${
                  item.nome_colaborador || "-"
                }`}
              </li>
            ))}
          </ul>
        ),
        rowExpandable: (record) =>
          record.items && record.items.length > 0,
      }}
      pagination={{ pageSize: 5 }}
      loading={loading}
      locale={{ emptyText: "Nenhuma despesa encontrada" }}
    />
  </div>
);
}