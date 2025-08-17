/** @format */

"use client";
import React, { useState, useEffect } from "react";
import {
  Button,
  Table,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  Space,
  notification,
  Popconfirm,
  Spin,
  Row,
  Col,
  Switch,
  message,
  FormInstance,
} from "antd";
import { Typography } from "antd";
import {
  SaveOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PlusOutlined,
  DeleteFilled,
  EditOutlined,
} from "@ant-design/icons";
import ErpLayout from "@/components/admin/erpl4tout";
import moment from "moment";
import * as XLSX from "xlsx";
import "jspdf-autotable";
import { saveAs } from "file-saver";
import * as ExcelJS from "exceljs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Empresa } from "@/components/types/companyType";
import { jwtDecode } from "jwt-decode";
import dayjs from "dayjs";
import { decode } from "jsonwebtoken";
import { ProjectData } from "../../gestao_de_projectos/components/types";
import { set } from "lodash";
import PermissionValidator from "@/components/validator";
interface ItemDespesaForm {
  codigo: string;
  descricao: string;
  categoria: string;
  valor: number;
  quantidade: number;
  total: number;
  data: string; // Data em formato string, mas poderia ser uma instância de Date dependendo do seu caso
  formaPagamento: string;
}

interface FormValues {
  ativo: boolean;
  numero: number;
  company_id: number;
  user_id: number;
  items: ItemDespesaForm[];
}


interface DecodedToken {
  isAdmin: any;
  plano: any;
  empresa: any;
  id: number; // Identificador do usuário como número
  exp?: number; // Campo de expiração opcional
  permissions?: {
    despesas?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
}

const { Option } = Select;
const { RangePicker } = DatePicker;


interface ProjectBackendData {
  id: number;
  codigo: string;
  nome_projeto: string;
  data_inicio: string;
  data_previsao_conclusao: string;
  id_colaboradores: number | null;
  observacoes_projeto: string;
  localizacao: string;
  empresa_id: number;
 nome: string | null;
}


interface Despesa {
  nome_colaborador: any;
  descricao_outros: any;
  nome_projeto: any;
  quantidade: any;
  id?: number;
  codigo: string;
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
  centroCusto: string;
  formaPagamento: string;
  observacoes: string;
  ativo: boolean;
  empresa_id: string;
  user_id: string;
}
interface AdjustmentRow {
  codigo: unknown;
  descricao: unknown;
  categoria: unknown;
  data: string;
  formaPagamento: unknown;
  key: string;
  artigo: string;
  tipoDeAjuste: string;
  quantidade: number;
  valor:number
}
const categorias = [
  "Alimentação",
  "Transporte",
  "Manutenção",
  "Serviços",
  "Outros",
];
const formasPagamento = ["Dinheiro", "Cartão", "Transferência", "Boleto"];
const centrosCusto = ["TI", "RH", "Financeiro", "Marketing", "Operações"];

const DespesasForm: React.FC = () => {
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [editingDespesa, setEditingDespesa] = useState<Despesa | null>(null);
  const [isDespesaModalVisible, setIsDespesaModalVisible] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false); // Estado de carregamento para salvar
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [metodoPagamento, setMetodoPagamento] = useState<string | undefined>(
    undefined
  );
  const [dispesaId, setDispesaID]=useState<any>()
  const [compraId, setCompraId] = useState<any>();
  const [printer, setPrinter] = useState<boolean>(false);
  const [company, setCompany] = useState<Empresa>();
  const [companyId, setCompanyId] = useState();
  const [articles, setArticles] = useState<any[]>([]); // Lista de artigos
  const [fetching, setFetching] = useState<boolean>(true);
  const [dataSource, setDataSource] = useState<AdjustmentRow[]>([]);
  const [armazens, setArmazens] = useState<any[]>([]);
  const [FormValue, setFormValues] = useState<FormValues>();
  const [selectedArticleInfo, setSelectedArticleInfo] = useState<any>(null);
  const [ajuste, setAjuste] = useState<string>();
const [qtd, setQtd]=useState<number>(1)
const [valorunit, setValorUnit]= useState<number>()
const [vtotal,setVtotal]=useState<number>()
// Added state variables for projecto_id and outros_id
const [projecto_id, setProjectoId] = useState<number | null>(null);
const [outros_id, setOutrosId] = useState<number | null>(null);

  const [NextNumber, setNextNumber] = useState<number>();
 const [responseData, setResponseData] = useState(false); // Dados retornados
  const [selectedartigo, setSelectedartigo] = useState<any | null>(null); // artigo selecionado
 const [value, setValue] = useState(0)
 const [isEditing, setIsEditing] = useState(true);

 const [despesa, setDespesa] = useState<string>('');
 const [formType, setFormType] = useState<string>(''); // Add this state to track which form to show

 const handleChange = (value: string) => {
  setDespesa(value);
  setFormType(value); // Set the form type

  // Condição baseada na seleção
  if (value === 'despesas_gerais') {
    fetchData();
    return
  } else if (value === 'despesas_projetos') {
    fetchDataproject()
    return
  } else if (value === 'outras_despesas') {
    fetchDataOutros()
    return
  }
};

 console.log(dispesaId)
if(valorunit ){
  const total = valorunit * qtd
  setVtotal(total)
}
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE || "";

  const selectedDespesas = selectedRowKeys.length
    ? despesas.filter((despesa) => selectedRowKeys.includes(despesa.id!))
    : despesas;
    useEffect(() => { 
      fetchData()
    }, [companyId]);

  // Updated fetchData function for collaborators
const fetchData = async () => {
  if (!companyId) return;

  try {
    setLoading(true);

    const token = localStorage.getItem("user");
    if (!token) {
      throw new Error("No authentication token found");
    }

    const response = await fetch(`${URL_BASE}/colaboradores/${companyId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Error fetching collaborators");
    }

    const result = await response.json();
    // Access the data array from the response
    if (result.success && Array.isArray(result.data)) {
      setArticles(result.data);
    }

    setLoading(false);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Error fetching data:", error.message);
      message.error("Unable to load data. Please refresh the page.", 3);
    } else {
      console.error("Unknown error while fetching data:", error);
      message.error("An unknown error occurred. Please try again.", 3);
    }
    setLoading(false);
  }
};

  const fetchDataproject = async () => {
    if (!companyId) return; // Verificar se o companyId está disponível

    try {
      setLoading(true);

      // Buscar artigos
      const articlesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_URL_BASE}/projetos/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }
      );
      if (!articlesResponse.ok) {
        throw new Error("Erro ao buscar artigos");
      }
      const articlesData = await articlesResponse.json();
      setArticles(articlesData);

      setLoading(false);
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Erro ao buscar dados:", error.message);
        message.error(
          "Não foi possível carregar os dados. Por favor, recarregue a página.",
          3
        );
      } else {
        console.error("Erro desconhecido ao buscar dados:", error);
        message.error(
          "Ocorreu um erro desconhecido. Por favor, tente novamente.",
          3
        );
      }
      setLoading(false);
    }
  };
 
  const fetchDataOutros = async () => {
    if (!companyId) return; // Verificar se o companyId está disponível

    try {
      setLoading(true);

      // Buscar artigos
      const articlesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_URL_BASE}/outros-projetos/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }
      );
      if (!articlesResponse.ok) {
        throw new Error("Erro ao buscar artigos");
      }
      const articlesData = await articlesResponse.json();
      console.log(articlesData)
      setArticles(articlesData);

      setLoading(false);
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Erro ao buscar dados:", error.message);
        message.error(
          "Não foi possível carregar os dados. Por favor, recarregue a página.",
          3
        );
      } else {
        console.error("Erro desconhecido ao buscar dados:", error);
        message.error(
          "Ocorreu um erro desconhecido. Por favor, tente novamente.",
          3
        );
      }
      setLoading(false);
    }
  };

  const fetchDataByNumber = async (newValue: number, id: any) => {
    console.log("Valor recebido:", newValue);
  
    try {
      setLoading(true);
      const response = await fetch(
        `${URL_BASE}/despesasbynumber/${id}/${newValue}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user")}`,
          },
        }
      );
  
      if (!response.ok) {
        message.error(`Erro ao buscar dados: ${response.statusText}`);
        resetAllFieldsExceptOne(form, "document_type");
        setResponseData(false);
        return;
      }
  
      const data = await response.json();
  
      if (data && Array.isArray(data)) {
        console.log("Dados recebidos:", data);
        setDespesas(data);
        
        // Use newValue diretamente aqui
        data.forEach((item: any) => {
          form.setFieldsValue({
            numero: newValue, // <-- atualização usando newValue
            despesa_id: item.despesa_id || '',
            ativo: item.ativo || false,
            company_id: item.company_id || '',
            user_id: item.user_id || '',
            codigo: item.codigo || '',
            descricao: item.descricao || '',
            categoria: item.categoria || '',
            valor: parseFloat(item.valor) || 0,
            quantidade: item.quantidade || 0,
            data: item.data ? dayjs(item.data) : null,
            formaPagamento: item.formaPagamento || '',
          });
        });
        
        setDispesaID(data[0]?.despesa_id || null);
        setDataSource(data);
        setResponseData(true);
      } else {
        message.warning("Nenhum dado encontrado para este número de documento.");
        setResponseData(false);
      }
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      message.error("Erro ao buscar dados. Verifique a conexão com o servidor.");
      setResponseData(false);
    } finally {
      setLoading(false);
    }
  };
  const resetAllFieldsExceptOne = (
    form: FormInstance,
    exceptionField: string
  ) => {
    const currentValues = form.getFieldsValue();
    const resetValues = Object.keys(currentValues).reduce((acc, key) => {
      if (key !== exceptionField) {
        acc[key] = undefined; // Reseta o campo
      }
      return acc;
    }, {} as Record<string, any>);

    form.setFieldsValue(resetValues);
  };

  const handleValueChange = (newValue: number | null) => {
    if (newValue === null) return;
    setValue(newValue);
    setNextNumber(newValue);
    fetchDataByNumber(newValue, companyId);
  };
useEffect(() => {
           const token = localStorage.getItem("user");
            const companyData = localStorage.getItem("companyData");
            
           if (token ) {
             try {
               const decodedUser: DecodedToken = decode(token) as DecodedToken;
               if (decodedUser.permissions && decodedUser.permissions.despesas) {
                const { create, edit, view } = decodedUser.permissions.despesas;
                setPermissionCreate(!!create);
                setPermissionEdit(!!edit);
                setPermissionView(!!view);
              }
               if (decodedUser.isAdmin===false) {
                 setUserId(decodedUser.id);
                 setUserId(decodedUser.id);
                 console.log(decodedUser.empresa);
                 setCompany(decodedUser.empresa);
                 setCompanyId(decodedUser.empresa.id);
                 fetchNextCodigo(decodedUser.empresa.id)             
                 return;             
               }
               if(companyData){     
                setPermissionCreate(true);
                setPermissionEdit(true);
                setPermissionView(true);            
                 const companyDataJson = JSON.parse(companyData);
                 console.log("dados",companyDataJson)
                 console.log(companyDataJson)     
                 setUserId(null);             
                 setCompanyId(companyDataJson.id);
                 fetchNextCodigo(companyDataJson.id)
                 setCompany(companyDataJson);
                 return;
               }
               
             } catch (error) {
               console.error("Erro ao decodificar o token:", error);
             }
           } }, []); 
  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => {
      setSelectedRowKeys(keys as number[]);
    },
  };
const handleAddDespesa = async (values: Omit<Despesa, "id">) => {
  const formValues = form.getFieldsValue();

  const payload = {
    ...formValues,
    numero: NextNumber,
    user_id: userId,
    empresa_id: companyId,
    // If "despesas_gerais" is selected, send the collaborator id
    colaborador_id: formType === "despesas_gerais" ? selectedartigo?.id : null,
    // If "despesas_projetos" is selected, send the project id
    projeto_id: formType === "despesas_projetos" ? projecto_id : null,
    // If "outras_despesas" is selected, send the outros id
    outros_id: formType === "outras_despesas" ? outros_id : null,
  };

  console.log("Payload para salvar despesa:", payload);

  const url = `${URL_BASE}/despesas`;
  try {
    setSaving(true);
    const token = localStorage.getItem("user");
    if (!token) {
      throw new Error("Token de autenticação não encontrado.");
    }
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: "Erro desconhecido" }));
      throw new Error(errorData.message || "Erro na requisição.");
    }

    notification.success({
      message: "Despesa criada com sucesso!",
    });

    setIsDespesaModalVisible(false);
    setEditingDespesa(null);
    setIsEditing(false);
    fetchNextCodigo(companyId);
    form.resetFields(); // Reset other fields but keep the new number
  } catch (error) {
    if (error instanceof Error) {
      notification.error({
        message: error.message || "Erro ao salvar despesa.",
      });
    } else {
      notification.error({
        message: "Erro desconhecido ao salvar despesa.",
      });
    }
  } finally {
    setSaving(false);
  }
};
  const handleEditDespesa = async () => {
    try {
      const values = form.getFieldsValue();
      
      if (!dispesaId) {
        message.error('Nenhuma despesa selecionada para editar');
        return;
      }

      if (!values.rows?.[0]) {
        message.error('Nenhum item de despesa encontrado');
        return;
      }

      const formattedData = {
        despesa_id: dispesaId,
        projecto_id:projecto_id,
        outros_id:outros_id,
        numero: values.numero,
        ativo: values.ativo ? 1 : 0,
        company_id: companyId,
        user_id: userId,
        codigo: values.rows[0].codigo,
        descricao: values.rows[0].descricao,
        categoria: values.rows[0].categoria,
        valor: values.rows[0].valor?.toString(),
        quantidade: values.rows[0].quantidade,
        data: values.rows[0].data ? dayjs(values.rows[0].data).format('YYYY-MM-DD') : null,
        formaPagamento: values.rows[0].formaPagamento
      };

      const response = await fetch(`${URL_BASE}/despesas/${dispesaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('user')}`
        },
        body: JSON.stringify(formattedData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao atualizar despesa');
      }

      message.success('Despesa atualizada com sucesso!');
      setIsDespesaModalVisible(false);
      form.resetFields();
      fetchDataByNumber(values.numero, companyId);
      setIsEditing(false);
      
    } catch (error) {
      console.error('Erro ao editar despesa:', error);
      message.error('Erro ao atualizar despesa. Tente novamente.');
    }
  };
  // Função para deletar uma despesa
  const handleDeleteDespesa = async (id: number) => {
    try {
      const response = await fetch(`${URL_BASE}/despesas/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('user')}`
        }
      });

      if (!response.ok) {
        throw new Error('Erro ao anular despesa');
      }

      message.success('Despesa anulada com sucesso');
      // Limpa a tabela
      setDataSource([]);
      // Reseta o formulário
      form.resetFields();
      // Busca o próximo número disponível
      fetchNextNumber();
      setIsEditing(true);

    } catch (error) {
      console.error('Erro ao anular despesa:', error);
      message.error('Erro ao anular despesa');
    }
  };

  // Função para filtrar as despesas
  const filteredDespesas = despesas.filter((despesa) => {
    const { categoria, centroCusto, formaPagamento, dateRange } = filters;

    const matchesCategoria = categoria ? despesa.categoria === categoria : true;
    const matchesCentroCusto = centroCusto
      ? despesa.centroCusto === centroCusto
      : true;
    const matchesFormaPagamento = formaPagamento
      ? despesa.formaPagamento === formaPagamento
      : true;
    const matchesDateRange = dateRange
      ? moment(despesa.data).isBetween(dateRange[0], dateRange[1], "day", "[]")
      : true;

    return (
      matchesCategoria &&
      matchesCentroCusto &&
      matchesFormaPagamento &&
      matchesDateRange
    );
  });
  const handleDespesas = async (despesa:any) => {
    console.log(despesa)
    const selected = articles.find((article) => article.id === value);
    if (selected) {
      setSelectedartigo(selected);
    }
  };

  // Função para exportar para Excel
  const handleExportExcel = async () => {
    const dataToExport = selectedDespesas.map(({ id, ...rest }) => rest);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Despesas");

    worksheet.columns = [
      { header: "Código", key: "codigo", width: 15 },
      { header: "Descrição", key: "descricao", width: 30 },
      { header: "Categoria", key: "categoria", width: 20 },
      { header: "Valor", key: "valor", width: 15 },
      { header: "Data", key: "data", width: 20 },
      { header: "Centro de Custo", key: "centroCusto", width: 25 },
      { header: "For.Pagamento", key: "formaPagamento", width: 20 },
      { header: "Observações", key: "observacoes", width: 30 },
    ];

    dataToExport.forEach((despesa) => {
      worksheet.addRow(despesa);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), "despesas_selecionadas.xlsx");
  };



  const formatDate = (dateString:any) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT');
  };

  const formatCurrency = (amount:any) => {
    return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'MZN' }).format(amount);
  }
  
  const handleExportPDF = () => {
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    
    const titleFontSize = 10;
    const headerFontSize = 8;
    const textFontSize = 8;
    const rowHeight = 8;
    let yPosition = margin;
    const currentDate = new Date().toLocaleDateString("pt-PT");
  
    if (!company) {
      console.error("Company data is missing, cannot generate report.");
      return;
    }
  
    // Novo modelo de cabeçalho (mesmo do exportToPDF)
    const addHeader = () => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`${company?.descricao || ""}`, margin, margin + 10);
      doc.text(`${company?.provincia || ""}`, margin, margin + 15);
      doc.text(`Telefone: ${company?.numero || ""}`, margin, margin + 20);
      doc.text(`Email: ${company?.email || ""}`, margin, margin + 25);
  
       // Adiciona entidade à direita do cabeçalho
    // Obtém a entidade do primeiro registro, se disponível
    const entidade = (despesas && despesas.length > 0)
    ? (despesas[0].nome_projeto || despesas[0].nome_colaborador || despesas[0].descricao_outros || "")
    : "";
  doc.setFontSize(10);
  doc.text(`Entidade: ${entidade}`, pageWidth - margin, margin + 10, { align: "right" });
  
  
      doc.setFontSize(titleFontSize);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 255);
      doc.text("Relatório de Despesas", margin, margin + 40);
      doc.setTextColor(0, 0, 0);
  
      doc.setLineWidth(0.3);
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, margin + 45, pageWidth - margin, margin + 45);
  
      yPosition = margin + 50;
    };
  
    const addTableHeader = () => {
      // Atualizado: remova "Categoria"
      const headers = [
        "Código",
        "Descrição",
        "Quantidade",
        "Valor",
        "Total",
        "Data",
        "Pag."
      ];
      // Ajuste as larguras: total de 7 colunas (ajuste conforme necessário)
      const colWidths = [15, 40, 20, 25, 25, 30, 30];
      const tableWidth = colWidths.reduce((a, b) => a + b, 0);
      doc.setFontSize(headerFontSize);
      doc.setFont("helvetica", "bold");
      doc.setFillColor(173, 216, 230);
      doc.rect(margin, yPosition, tableWidth, rowHeight, "F");
  
      headers.forEach((header, index) => {
        const x = margin + colWidths.slice(0, index).reduce((a, b) => a + b, 0);
        doc.text(header, x + 2, yPosition + rowHeight - 2);
      });
      yPosition += rowHeight;
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
    };
  
    const addNewPage = () => {
      doc.addPage();
      yPosition = margin;
      addHeader();
      addTableHeader();
    };
  
    if (!despesas || despesas.length === 0) {
      addHeader();
      doc.setFontSize(textFontSize);
      doc.setFont("helvetica", "normal");
      doc.text("Nenhuma despesa para exibir.", margin, yPosition + 10);
      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl);
      return;
    }
  
    addHeader();
    addTableHeader();
  
    const colWidths = [15, 40, 20, 25, 25, 30, 30];
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);
    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "normal");
  
    let sumTotal = 0;
    
    despesas.forEach((d, rowIndex) => {
      if (yPosition + rowHeight > pageHeight - margin) {
        addNewPage();
      }
  
      const fillColor = rowIndex % 2 === 0 ? [255, 255, 255] : [240, 248, 255];
      doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
      doc.rect(margin, yPosition, tableWidth, rowHeight, "F");
  
      // Calcula Total = valor * quantidade.
      const valorNum = typeof d.valor === "number" ? d.valor : parseFloat(d.valor);
      const total = valorNum * Number(d.quantidade);
      sumTotal += total;
  
      // Monta a linha sem "Categoria"
      const row = [
        d.codigo,
        d.descricao,
        d.quantidade.toString(),
        typeof d.valor === "number"
          ? formatCurrency(d.valor)
          : formatCurrency(parseFloat(d.valor)),
        formatCurrency(total),
        d.data ? formatDate(d.data) : "N/A",
        d.formaPagamento,
      ];
  
      row.forEach((cell, colIndex) => {
        const x = margin + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
        doc.setTextColor(0, 0, 0);
        doc.text(String(cell), x + 2, yPosition + rowHeight - 2);
      });
  
      yPosition += rowHeight;
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
    });
  
    // Exibe o total geral fora da tabela, que é a soma dos totais de cada linha.
    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "italic");
    doc.text("Total:", pageWidth - margin - 70, yPosition + 10);
    doc.text(formatCurrency(sumTotal), pageWidth - margin - 30, yPosition + 10);
  
    // Rodapé
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Processado por computador", margin, pageHeight - 15);
    doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);
  
    doc.save("relatorio_despesas_com_empresa.pdf");
};
const fetchNextCodigo = async (id: any) => {
  try {
    const response = await fetch(`${URL_BASE}/autocodeDespesas/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("user")}`,
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar próximo número');
    }

    const data = await response.json();
    
    // Set both the next number state and form field
    setNextNumber(data.nextCode);
    form.setFieldsValue({
      numero: data.nextCode
    });

  } catch (error) {
    console.error("Erro ao buscar próximo código:", error);
    message.error("Erro ao buscar próximo código");
  }
};

const handlePrint = () => {
  const doc = new jsPDF();
  const margin = 15;
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  
  const titleFontSize = 10;
  const headerFontSize = 8;
  const textFontSize = 8;
  const rowHeight = 8;
  let yPosition = margin;
  const currentDate = new Date().toLocaleDateString("pt-PT");

  if (!company) {
    console.error("Company data is missing, cannot generate report.");
    return;
  }

  // Novo modelo de cabeçalho (mesmo do exportToPDF)
  const addHeader = () => {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`${company?.descricao || ""}`, margin, margin + 10);
    doc.text(`${company?.provincia || ""}`, margin, margin + 15);
    doc.text(`Telefone: ${company?.numero || ""}`, margin, margin + 20);
    doc.text(`Email: ${company?.email || ""}`, margin, margin + 25);

     // Adiciona entidade à direita do cabeçalho
  // Obtém a entidade do primeiro registro, se disponível
  const entidade = (despesas && despesas.length > 0)
  ? (despesas[0].nome_projeto || despesas[0].nome_colaborador || despesas[0].descricao_outros || "")
  : "";
doc.setFontSize(10);
doc.text(`Entidade: ${entidade}`, pageWidth - margin, margin + 10, { align: "right" });


    doc.setFontSize(titleFontSize);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 255);
    doc.text("Relatório de Despesas", margin, margin + 40);
    doc.setTextColor(0, 0, 0);

    doc.setLineWidth(0.3);
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, margin + 45, pageWidth - margin, margin + 45);

    yPosition = margin + 50;
  };

  const addTableHeader = () => {
    // Atualizado: remova "Categoria"
    const headers = [
      "Código",
      "Descrição",
      "Quantidade",
      "Valor",
      "Total",
      "Data",
      "Pag."
    ];
    // Ajuste as larguras: total de 7 colunas (ajuste conforme necessário)
    const colWidths = [15, 40, 20, 25, 25, 30, 30];
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);
    doc.setFontSize(headerFontSize);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(173, 216, 230);
    doc.rect(margin, yPosition, tableWidth, rowHeight, "F");

    headers.forEach((header, index) => {
      const x = margin + colWidths.slice(0, index).reduce((a, b) => a + b, 0);
      doc.text(header, x + 2, yPosition + rowHeight - 2);
    });
    yPosition += rowHeight;
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
  };

  const addNewPage = () => {
    doc.addPage();
    yPosition = margin;
    addHeader();
    addTableHeader();
  };

  if (!despesas || despesas.length === 0) {
    addHeader();
    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "normal");
    doc.text("Nenhuma despesa para exibir.", margin, yPosition + 10);
    const pdfBlob = doc.output("blob");
    const pdfUrl = URL.createObjectURL(pdfBlob);
    window.open(pdfUrl);
    return;
  }

  addHeader();
  addTableHeader();

  const colWidths = [15, 40, 20, 25, 25, 30, 30];
  const tableWidth = colWidths.reduce((a, b) => a + b, 0);
  doc.setFontSize(textFontSize);
  doc.setFont("helvetica", "normal");

  let sumTotal = 0;
  
  despesas.forEach((d, rowIndex) => {
    if (yPosition + rowHeight > pageHeight - margin) {
      addNewPage();
    }

    const fillColor = rowIndex % 2 === 0 ? [255, 255, 255] : [240, 248, 255];
    doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
    doc.rect(margin, yPosition, tableWidth, rowHeight, "F");

    // Calcula Total = valor * quantidade.
    const valorNum = typeof d.valor === "number" ? d.valor : parseFloat(d.valor);
    const total = valorNum * Number(d.quantidade);
    sumTotal += total;

    // Monta a linha sem "Categoria"
    const row = [
      d.codigo,
      d.descricao,
      d.quantidade.toString(),
      typeof d.valor === "number"
        ? formatCurrency(d.valor)
        : formatCurrency(parseFloat(d.valor)),
      formatCurrency(total),
      d.data ? formatDate(d.data) : "N/A",
      d.formaPagamento,
    ];

    row.forEach((cell, colIndex) => {
      const x = margin + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
      doc.setTextColor(0, 0, 0);
      doc.text(String(cell), x + 2, yPosition + rowHeight - 2);
    });

    yPosition += rowHeight;
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
  });

  // Exibe o total geral fora da tabela, que é a soma dos totais de cada linha.
  doc.setFontSize(textFontSize);
  doc.setFont("helvetica", "italic");
  doc.text("Total:", pageWidth - margin - 70, yPosition + 10);
  doc.text(formatCurrency(sumTotal), pageWidth - margin - 30, yPosition + 10);

  // Rodapé
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("Processado por computador", margin, pageHeight - 15);
  doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);

  const pdfBlob = doc.output("blob");
  const pdfUrl = URL.createObjectURL(pdfBlob);
  window.open(pdfUrl);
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
  
    // Cabeçalho: informações da empresa
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`${company?.descricao || ""}`, margin, margin + 10);
    doc.text(`${company?.provincia || ""}`, margin, margin + 15);
    doc.text(`Telefone: ${company?.numero || ""}`, margin, margin + 20);
    doc.text(`Email: ${company?.email || ""}`, margin, margin + 25);
 // Adiciona entidade à direita do cabeçalho
  // Obtém a entidade do primeiro registro, se disponível
  const entidade = (despesas && despesas.length > 0)
    ? (despesas[0].nome_projeto || despesas[0].nome_colaborador || despesas[0].descricao_outros || "")
    : "";
  doc.setFontSize(10);
  doc.text(`Entidade: ${entidade}`, pageWidth - margin, margin + 10, { align: "right" });
  
    // Título do Relatório em azul
    doc.setFontSize(titleFontSize);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 255);
    doc.text("Relatório de Despesas", margin, margin + 40);
    doc.setTextColor(0, 0, 0);
  
    // Linha de separação
    doc.setLineWidth(0.3);
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, margin + 45, pageWidth - margin, margin + 45);
  
    // Cabeçalhos da Tabela
    let yPosition = margin + 50;
    const tableWidth = pageWidth - 2 * margin;
    doc.setFillColor(173, 216, 230);
    doc.rect(margin, yPosition, tableWidth, rowHeight, "F");
  
    doc.setFontSize(headerFontSize);
    doc.setFont("helvetica", "bold");
    doc.text("Código", margin + 5, yPosition + 6);
    doc.text("Descrição", margin + 35, yPosition + 6);
    doc.text("Valor", margin + 115, yPosition + 6);
    doc.text("Data", margin + 145, yPosition + 6);
    doc.text("Pag.", margin + 175, yPosition + 6);
  
    yPosition += rowHeight;
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
  
    // Corpo da Tabela (utilizando filteredDespesas)
    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "normal");
  
    filteredDespesas.forEach((despesa, index) => {
      const isEvenRow = index % 2 === 0;
      doc.setFillColor(isEvenRow ? 240 : 255, 248, 255);
      doc.rect(margin, yPosition, tableWidth, rowHeight, "F");
  
      doc.setTextColor(0, 0, 0);
      doc.text(String(despesa.codigo), margin + 5, yPosition + 6);
      doc.text(String(despesa.descricao), margin + 35, yPosition + 6);
      doc.text(String(formatCurrency(despesa.valor)), margin + 115, yPosition + 6);
      doc.text(despesa.data ? formatDate(despesa.data) : "N/A", margin + 145, yPosition + 6);
      doc.text(String(despesa.formaPagamento), margin + 175, yPosition + 6);
  
      yPosition += rowHeight;
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
  
      // Se o próximo row extrapolar a página, adiciona uma nova:
      if (yPosition + rowHeight > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }
    });
  
    // Total de Despesas
    const totalDespesasValue = despesas.reduce(
      (acc, item) => acc + parseFloat(item.valor.toString()),
      0
    );
    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "italic");
    doc.text("Total:", pageWidth - margin - 70, yPosition + 10);
    doc.text(formatCurrency(totalDespesasValue), pageWidth - margin - 30, yPosition + 10);
  
    // Rodapé
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Processado por computador", margin, pageHeight - 15);
    doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);
  
    doc.save("relatorio_despesas.pdf");
};

  const handleInputChange = (
    key: string,
    field: keyof AdjustmentRow,
    value: any
  ) => {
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
                row.tipoDeAjuste === "aumento"
                  ? estoqueAtual + value
                  : estoqueAtual - value;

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

  const handleAddRow = () => {
    const newRow: AdjustmentRow = {
      descricao: "",
      valor: 0,
      codigo: "",
      categoria: "",
      formaPagamento: "",
      data: '', 
      key: `${Date.now()}-${Math.random()}`,
      artigo: "",
      tipoDeAjuste: "",
      quantidade: 0,
    };

    setDataSource([...dataSource, newRow]); // Adiciona nova linha mantendo as existentes
    setIsEditing(false); // Habilita o botão gravar
  };

  const handleRemoveRow = (key: string) => {
    setDataSource(dataSource.filter(item => item.key !== key));
    fetchNextNumber(); // Atualiza o número após remover item
  };

  const handleArtigoChange = (key: string, artigoId: string) => {
    if (!Array.isArray(articles)) return;
    
    const artigo = articles.find((art) => art.id === artigoId);
    if (!artigo) return;
  
    // Se o formType for 'despesas_projetos', define o id de projeto;
    // Se for 'outras_despesas', define o id nos outros;
    if (formType === 'despesas_projetos') {
      setProjectoId(Number(artigoId));
      setOutrosId(null);
    } else if (formType === 'outras_despesas') {
      setOutrosId(Number(artigoId));
      setProjectoId(null);
    } else {
      setSelectedartigo(artigo);
    }
  
    setDataSource(prev =>
      prev.map(row => {
        if (row.key === key) {
          return {
            ...row,
            artigo: artigoId,
            descricao: artigo.descricao || artigo.nome_projeto || artigo.nome,
            valor: artigo.valor || 0,
          };
        }
        return row;
      })
    );
  
    setSelectedArticleInfo(artigo);
  };
  
  const [tableArticles, setTableArticles] = useState<any[]>([]);

  const fetchTableArticles = async () => {
    if (!companyId) return;
    try {
      const response = await fetch(`${URL_BASE}/listardespesas/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`,
        },
      });
      
      if (!response.ok) throw new Error("Failed to fetch articles");
      
      const data = await response.json();
      setTableArticles(data);
    } catch (error) {
      console.error("Error fetching table articles:", error);
      message.error("Erro ao carregar artigos");
    }
  };

  useEffect(() => {
    if (companyId) {
      fetchTableArticles();
    }
  }, [companyId]);

  const columns = [
    { title: "Código", dataIndex: "codigo", key: "codigo" },
    { title: "Descrição", dataIndex: "descricao", key: "descricao" },
    { title: "Categoria", dataIndex: "categoria", key: "categoria" },
    { title: "Valor", dataIndex: "valor", key: "valor" },
    { title: "Data", dataIndex: "data", key: "data" },
    { title: "Centro de Custo", dataIndex: "centroCusto", key: "centroCusto" },
    {
      title: "F.Pagamento",
      dataIndex: "formaPagamento",
      key: "formaPagamento",
    },
    { title: "Observações", dataIndex: "observacoes", key: "observacoes" },
    {
      title: "Ações",
      key: "acoes",
      render: (_: any, record: Despesa | null) => (
        <Space>
         
          <Popconfirm
            title="Você tem certeza que deseja excluir?"
            onConfirm={() => {
              if (record && record.id) {
                // Verifique se 'record' e 'record.id' não são null
                handleDeleteDespesa(record.id);
              }
            }}
            okText="Sim"
            cancelText="Não"
          >
            <Button danger>Excluir</Button>
          </Popconfirm>

        </Space>
      ),
    },
  ];
  console.log(vtotal)
  const myDate = editingDespesa?.data;
  const validDate = myDate ? dayjs(myDate) : null;
  
  const handleValuesChange = (changedValues: any, allValues: any) => {
   
    // Verifica se rows está definido e é um array
    const rows = (allValues.rows || []).map((row: any, index: number) => {
      const quantidade = row.quantidade || 0;
      const valor = row.valor || 0;
      const total = Math.floor(quantidade * valor); // Ou Math.round
      return { ...row, total };
    });
  
    form.setFieldsValue({ rows });
  };
  



const column = [
  {
    title: "Código",
    dataIndex: "codigo",
    key: "codigo",
    render: (_: any, record: AdjustmentRow, index: number) => (
      <Form.Item
        label="Código"
        name={['rows', index, 'codigo']}
        rules={[{ required: true, message: "Informe o código da despesa!" }]}
        initialValue={record.codigo}
        style={{ width: 250 }}
      >
        <Select
          placeholder="Selecione uma Despesa"
          onChange={(value) => {
            const selectedDespesa = tableArticles.find(art => art.id === value);
            if (selectedDespesa) {
              form.setFieldsValue({
                rows: {
                  ...form.getFieldValue("rows"),
                  [index]: {
                    ...form.getFieldValue(["rows", index]),
                    descricao: selectedDespesa.descricao,
                    valor: selectedDespesa.valor || 0,
                    quantidade: 1,
                    data: dayjs(),
                    formaPagamento: '',
                  },
                },
              });
            }
          }}
          loading={loading}
          showSearch
          filterOption={(input, option) =>
            typeof option?.label === "string" && 
            option.label.toLowerCase().includes(input.toLowerCase())
          }
          style={{ width: 250 }}
        >
          {Array.isArray(tableArticles) && tableArticles.map((item) => (
            <Select.Option 
              key={item.id} 
              value={item.id} 
              label={item.descricao}
            >
              {item.codigo} - {item.descricao}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    ),
  },
  {
    title: "Despesa",
    dataIndex: "descricao",
    key: "descricao",
    render: (_: any, record: AdjustmentRow, index: number) => (
      <Form.Item
        label="Despesa"
        name={['rows', index, 'descricao']}
        initialValue={record.descricao}
        rules={[{ required: true, message: "Selecione uma Despesa" }]}
        style={{ width: 150 }}
      >
       <Input  style={{ width: 150 }}/>
      </Form.Item>
    ),
  },
  {
    title: "Valor",
    dataIndex: "valor",
    key: "valor",
    render: (_: any, record: AdjustmentRow, index: number) => (
      <Form.Item
        label="Valor"
        name={['rows', index, 'valor']}
        rules={[{ required: true, message: 'Informe o valor da despesa!' }]}
        initialValue={record.valor}
        style={{ width: 150 }}
      >
        <InputNumber
          style={{ width: '100%' }}
          min={0}
          step={0.01}
          precision={2}
          onChange={() => setValorUnit(record.valor)}
          
        />
      </Form.Item>
    ),
  },
  {
    title: "QTD",
    dataIndex: "quantidade",
    key: "quantidade",
    render: (_: any, record: AdjustmentRow, index: number) => (
      <Form.Item
        label="Qtd"
        name={['rows', index, 'quantidade']}
        initialValue={record.quantidade} // Preenche a quantidade da despesa
        style={{ width: 150 }}
      >
        <InputNumber
          style={{ width: '100%' }}
          min={0}
          step={0.01}
          precision={2}
          onChange={() => setQtd(record.quantidade)}
        />
      </Form.Item>
    ),
  },
  {
    title: "Total",
    dataIndex: "total",
    key: "total",
    render: (_: any, record: AdjustmentRow, index: number) => (
      <Form.Item
        label="Total"
        name={['rows', index, 'total']}
        style={{ width: 150 }}
      >
        <InputNumber
          min={0}
          step={1}
          value={record.valor * record.quantidade} // Exibe o total calculado
        />
        {loading && <Spin style={{ marginLeft: 10 }} />}
      </Form.Item>
    ),
  },
  {
    title: 'Data',
    dataIndex: 'data',
    key: 'data',
    render: (_: any, record: AdjustmentRow, index: number) => {
      // Verifique se record.data é uma data válida
      const validDate = record.data ? dayjs(record.data) : null;

      // Se validDate não for válido, passar null
      const isValidDate = validDate && validDate.isValid() ? validDate : null;

      return (
        <Form.Item
          label="Data"
          name={['rows', index, 'data']}
          rules={[{ required: true, message: 'Informe a data da despesa!' }]}
          initialValue={isValidDate}
          style={{ width: 150 }}
        >
          <Input type="date" placeholder="Data" style={{ width: '100%' }} />
        </Form.Item>
      );
    },
  },
  {
    title: "Pagamento",
    dataIndex: "formaPagamento",
    key: "formaPagamento",
    render: (_: any, record: AdjustmentRow, index: number) => (
      <Form.Item
        label="F.Pagamento"
        name={['rows', index, 'formaPagamento']}
        initialValue={record.formaPagamento} // Preenche com a forma de pagamento
        rules={[{ required: true, message: 'Selecione a F.Pagamento!' }]}
        style={{ width: 150 }}
      >
        <Select>
          {formasPagamento.map((forma) => (
            <Option key={forma} value={forma}>
              {forma}
            </Option>
          ))}
        </Select>
      </Form.Item>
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

const fetchNextNumber = async () => {
  try {
    if (!companyId) {
      throw new Error('ID da empresa não encontrado');
    }

    const response = await fetch(`${URL_BASE}/autocodeDespesas/${companyId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('user')}`
      }
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar próximo número');
    }

    const data = await response.json();
    console.log('Próximo número:', data);

    // Atualiza o formulário com o próximo número
    form.setFieldsValue({
      numero: data.nextCode
    });

  } catch (error) {
    console.error('Erro ao buscar próximo número:', error);
    message.error('Erro ao buscar próximo número');
  }
};
  const handleAddClick = () => {
    if (!companyId) {
      message.error('ID da empresa não encontrado');
      return;
    }

    form.resetFields();
    fetchNextNumber(); // Busca e preenche o próximo número
  };

  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
     
      } catch (error) {
        console.error("Erro ao decodificar token", error);
      }
    }
  }, []);

  let disableNew = true;
  let disableSave = true;
  let disableUpdate = true;
  let disableCancel = true;
  let disablePrint = true;

  if (permissionCreate && !permissionEdit && !permissionView) {
    disableNew = false;
    disableSave = false;
    disablePrint = false;
  }
  if (!permissionCreate && permissionEdit && !permissionView) {
    disableUpdate = false;
    disablePrint = false;
  }
  if (!permissionCreate && !permissionEdit && permissionView) {
    disablePrint = false;
  }
  if (permissionCreate && permissionEdit && permissionView) {
    disableNew = false;
    disableSave = false;
    disableUpdate = false;
    disableCancel = false;
    disablePrint = false;
  }

  return (
<ErpLayout>
  <div className="flex flex-col w-full min-h-screen p-4">
  <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
    {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
      <Form
        onValuesChange={handleValuesChange}
        initialValues={{ rows: [] }}
        onFinish={handleAddDespesa}
        layout="vertical"
        form={form}
      >
        <div className="w-full">
          <h1 className="py-5 font-bold text-gray-700">Gestão de Despesas</h1>
          {loading ? (
            <Spin tip="Carregando..." />
          ) : (
            <>
              <Space style={{ marginBottom: 20 }}>
                <div className="flex gap-5 flex-wrap w-[90%]">
                  <Button
                    onClick={handleAddClick}
                    disabled={disableNew}
                  >
                    Novo
                  </Button>

                  <Button icon={<FileExcelOutlined />} onClick={handleExportExcel} disabled={disablePrint}>
                    Exportar Excel
                  </Button>
                  <Button icon={<FilePdfOutlined />} onClick={handleExportPDF} disabled={disablePrint}>
                    Exportar PDF
                  </Button>
                  <Button icon={<FilePdfOutlined />} onClick={handlePrint} disabled={disablePrint}>
                    Imprimir
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    style={{ marginLeft: 8 }}
                    disabled={disableSave || isEditing || !dataSource.length || form.getFieldValue('numero') < (NextNumber ?? 0)}
                  >
                    Guardar
                  </Button>
                  <Button
                    type="primary"
                    icon={<DeleteFilled />}
                    style={{ marginLeft: 8 }}
                    onClick={()=>handleDeleteDespesa(dispesaId)}
                    disabled={disableCancel}
                  >
                    Anular
                  </Button>
                  <Form.Item>
                    <Button
                      icon={<EditOutlined/>}
                      style={{ marginLeft: 8 }}
                      onClick={() => {
                        handleEditDespesa();
                        setIsEditing(true);
                      }}
                      disabled={disableUpdate || !responseData}
                    >
                      Editar
                    </Button>
                  </Form.Item>
                  <Form.Item label="" name="numero">
                    <InputNumber
                      value={NextNumber}
                      onChange={(value) => {
                        if (value) {
                          handleValueChange(value);
                          setNextNumber(value);
                        }
                      }}
                      min={0}
                      step={1}
                      disabled={loading}         // desabilita enquanto carrega
                      controls={{ upIcon: null, downIcon: null }}  // remove os ícones padrão
                    />
                  </Form.Item>
                  <div style={{ width: 200 }} className="flex gap-5">
                    <Form.Item label="" style={{ width: 200 }}>
                      <Select
                        placeholder="Tipo de Entidade"
                        value={despesa}
                        onChange={handleChange}
                        style={{ width: 200 }}
                      >
                        <Option value="despesas_gerais">Colaboradores</Option>
                        <Option value="despesas_projetos">Projectos</Option>
                        <Option value="outras_despesas">Outros</Option>
                      </Select>
                    </Form.Item>
                    {formType === 'despesas_gerais' ? (
                      <Form.Item label="">
                        <Select
                          placeholder="Selecione um Colaborador"
                          onChange={(value) => handleArtigoChange(value, value)}
                          loading={loading}
                          showSearch
                          filterOption={(input, option) =>
                            typeof option?.label === 'string' && 
                            option.label.toLowerCase().includes(input.toLowerCase())
                          }
                        >
                          {Array.isArray(articles) ? (
                            articles.map((collaborator) => (
                              <Option 
                                key={collaborator.id}
                                value={collaborator.id}
                                label={`${collaborator.nome} - ${collaborator.nuit}`}
                              >
                                <div>
                                  <span>{collaborator.nome}</span>
                                </div>
                              </Option>
                            ))
                          ) : (
                            <Option value="" disabled>Nenhum colaborador disponível</Option>
                          )}
                        </Select>
                      </Form.Item>
                    ) : (
                      <Form.Item label="" style={{ width: 200 }}>
                        <Select
                          placeholder="Entidade"
                          onChange={(value) => handleArtigoChange(value, value)}
                          loading={loading}
                          showSearch  
                          filterOption={(input, option) =>
                            typeof option?.label === 'string' && option.label.toLowerCase().includes(input.toLowerCase())
                          }
                          style={{ width: 200 }}
                        >
                          {Array.isArray(articles) ? (
                            articles.map((article, idx) => (
                              <Option 
                                key={`${article.id}-${idx}`}
                                value={article.id}
                                label={article.descricao || article.nome_projeto || article.nome}
                              >
                                {article.descricao || article.nome_projeto || article.nome}
                              </Option>
                            ))
                          ) : (
                            <Option value="" disabled>No data available</Option>
                          )}
                        </Select>
                      </Form.Item>
                    )}
                  </div>
                </div>
              </Space>
              <div className="flex flex-col gap-5">
                <Button
                  type="dashed"
                  onClick={handleAddRow}
                  icon={<PlusOutlined />}
                  style={{width:200}}
                >
                  Adicionar Despesa
                </Button>
                <div className="w-full overflow-x-auto">
                  <Table
                    dataSource={dataSource}
                    columns={column}
                    rowKey={(record) => record.key}
                    pagination={false}
                    bordered
                    scroll={{ x: '100%' }}
                    style={{
                      width: '100%'
                    }}
                  />
                </div>
              </div>
              <Modal
                open={isDespesaModalVisible}
                title={editingDespesa ? "Editar Despesa" : "Adicionar Despesa"}
                onCancel={() => {
                  setIsDespesaModalVisible(false);
                  setEditingDespesa(null);
                  form.resetFields();
                }}
                footer={null}
                width={1300}
              >
              </Modal>
            </>
          )}
        </div>
      </Form>
    )}
  </PermissionValidator>
  </div>
</ErpLayout>
  );
};

export default DespesasForm;
