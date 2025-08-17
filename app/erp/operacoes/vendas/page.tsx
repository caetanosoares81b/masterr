/** @format */

"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Form,
  Input,
  Button,
  Select,
  Dropdown,
  Drawer,
  Table,
  message,
  Tabs,
  Menu,
  Descriptions,
  Modal,
  List,
  Popconfirm,
  Row,
  Space,
  Spin,
  InputNumber,
  DatePicker,
  Tag,
} from "antd";
import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  FileAddOutlined,
  FileSearchOutlined,
  MenuFoldOutlined,
  PrinterOutlined,
  SaveOutlined,
  SelectOutlined,
} from "@ant-design/icons";
import { Client, Article, PaymentCondition, Item, Summary } from "./types"; // Certifique-se de que as interfaces estão corretas
import moment from "moment";
import ErpLayout from "@/components/admin/erpl4tout";
import type { FormInstance, SelectProps } from "antd";

import { FormListFieldData } from "antd/es/form";
import type { ColumnsType } from "antd/es/table";
import { jwtDecode } from "jwt-decode"; // Importação corrigida para o padrão ES6
import { GlobalForm } from "@/components/formBg";
import { printFormData } from "./components/print";
import { Empresa } from "@/components/types/companyType";
import { decode } from "jsonwebtoken";
import dayjs from "dayjs";
import { DecimalMzn } from "./components/mzn";
import { useLanguage } from "@/app/context/LanguageContext";
import { SerieEmVigor } from "@/app/pos/page";
import BuscarSerieEmVigor from "@/app/hooks/serieEmVigor";
import PermissionValidator from "@/components/validator";
import { useLogin } from "@/app/context/AuthContext";

interface TokenPayload {
  id: string;
  exp?: number; // Campo de expiração opcional
  // Outros campos conforme necessário
}

interface Fornecedor {
  id: number;
  codigo: string;
  nuit: string;
  nome: string;
  nome_do_fornecedor: string;
  morada_do_fornecedor: string;
  nuit_do_fornecedor: string;

  provincia: string;
  // Adicione outros campos conforme necessário
}
interface FormValues {
  distrito: string;
  nome: string;
  client_code: any;
  series_name: any;
  document_type: string;
  document_number: string;
  series: string; // Armazena o ID da série
  clientCode: string;
  clientName: string;
  address: string;
  nuit: string;
  items: Item[];
  paymentCondition: string;
  loadingLocation: string;
  unloadingLocation: string;
  emissionDate: dayjs.Dayjs; // Altere para dayjs.Dayjs
  tipo_artigo: string;
  nome_do_fornecedor: string;
  tipo_pagamento: string;
  forma_pagamento: string;
}

interface Series {
  id: string;
  ano: string;
  descricao: string;
  user_id: string;
}
interface Serie {
  id: number;
  ano: string;
}
// Interface para Armazem
interface Armazem {
  id: string;
  codigo: string;
  descricao: string;
  provincia: string;
  distritoCidade: string;
  bairro: string;
  numero: string;
  user_id: string;
  criado_em: string; // ou Date
  atualizado_em: string; // ou Date
}
// Interface para os itens da tabela
export interface TableItem {
  id: string;
  key: string; // Chave única do item (pode ser uma ID ou qualquer identificador único)
  code: string; // Código do artigo
  descricao: string; // Descrição do artigo
  quantity: number; // Quantidade
  unit_price: number; // Preço unitário
  medida: string; // Medida
  discount: number; // Desconto
  iva: number; // IVA
  warehouse?: string; // Armazém (opcional)
  tipo_artigo: string;
}

// Interface para os dados do formulário de vendas
export interface SaleForm {
  document_type: string; // Tipo de documento (ex.: Fatura, Proforma)
  document_number: string; // Número do documento
  series: string; // Série
  client_code: string; // Código do cliente
  nome: string; // Nome do cliente
  privincia: string; // Endereço do cliente
  nuit: string; // NUIT do cliente
  paymentCondition: string; // Condição de pagamento (ex.: Parcial, Completo)
  loadingLocation: string; // Local de carregamento
  unloadingLocation: string; // Local de descarregamento
  items: TableItem[]; // Lista de itens (relaciona com a interface TableItem)
}
interface SaleItem {
  id: string; // Identificador único do item
  sale_id: string; // Identificador da venda associada
  code: string; // Código do item
  descricao: string; // Descrição do item
  warehouse_id: string; // Identificador do armazém
  batch: string; // Lote do item (opcional)
  quantity: number; // Quantidade
  unit_price: number; // Preço unitário
  medida: string; // Unidade de medida
  discount: number; // Desconto em porcentagem
  iva: number; // IVA em porcentagem
}

interface ItemId {
  id: string;
}
interface DecodedToken {
  isAdmin: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    vendas?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
}
const { Option } = Select;
const { TabPane } = Tabs;

const handleFilterOption: SelectProps<string>["filterOption"] = (
  input,
  option
) => {
  if (typeof option?.children === "string") {
    return (option.children as string)
      .toLowerCase()
      .includes(input.toLowerCase());
  }
  return false;
};

// Para uso futuro
interface _SaleFormData {
  items: Item[];
  document_type: string;
  client_code: string;
  emissionDate: moment.Moment;
  total: number;
  ivaTotal: number;
}





const SalesForm: React.FC = () => {
  const [form] = Form.useForm<FormValues>();
  const [documentNumber, setDocumentNumber] = useState<string>("");
  const [clients, setClients] = useState<Client[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [companyId, setCompanyId] = useState<any>();
  const [series, setSeries] = useState<Serie[]>([]);
  const [documents, setDocuments] = useState<any>();
  const [getitems, setGetItems] = useState<SaleItem[]>([]);
  const [itemId, setItemId] = useState<ItemId | null>(null);
  const [printActive, setPrintActive] = useState<boolean>(false);
  const [user, setUser] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<any[]>([]);
  const[logo, setLogo] = useState<string | null>(null);
   const [comprasEdit, setEditcompras] = useState<FormValues>();
  const [paymentConditions, setPaymentConditions] = useState<
    PaymentCondition[]
  >([]);
  const [filteredData, setFilteredData] = useState(documents);
  const [selectedIvas, setSelectedCompras] = useState<any>(undefined);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [warehouseOptions, setWarehouseOptions] = useState<Armazem[]>([]); // Estado para armazéns
  const [seriesOptions, setSeriesOptions] = useState<Series[]>([]); // Estado para séries
  const [editingIvas, setEditVendas] = useState<any | null>(null);
  const [itemToPrint, setItemToPrint] = useState<SaleItem | null>(null);
  const [dataToPrint, setDataToPrint] = useState<SaleItem | null>(null);
  const [dataCompany, setDataCompany] = useState<Empresa>();
  const [FormValue, setFormValues] = useState<FormValues>();
  const [printData, setPrintData] = useState<Empresa>();
  const [documentTypeSelected, setDocumentTypeselected] = useState<any>();
  const [selectedVd, setSelectedVd] = useState<any>();
  const [tipoArtigo,setTipoArtigo] = useState<string |null>(null);
  const { language } = useLanguage();
  const [summary, setSummary] = useState<Summary>({
    merchandise: 0,
    iva: 0,
    discount: 0,
    total: 0
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isViewDraftVisible, setIsViewDraftVisible] = useState<boolean>(false);
  const [armazens, setArmazens] = useState<Armazem[]>([]);
  const [serie, setSerie] = useState<SerieEmVigor | null>(null);
    const { token, logout, isAuthenticated } = useLogin();
  const handleSerieCarregada = (serieCarregada: SerieEmVigor | null) => {
    setSerie(serieCarregada);
  };
 
  const [draftData, setDraftData] = useState<Array<{
    id: string;
    name: string;
    data: FormValues;
  }> | null>(null);
  const [NextNumber, setNextNumber] = useState<number>();
  const [draftKey] = useState(`draft_${userId}_${companyId}`);

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  const [value, setValue] = useState(0); // Estado para o valor atual

  const [responseData, setResponseData] = useState(false); // Dados retornados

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

const fetchData = async (newValue: number, document_type: any, id: any) => {
  if (!document_type) {
    message.warning("selecione o tipo de documento")
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(
      `${URL_BASE}/sales/${newValue}/${document_type}/${id}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${localStorage.getItem("user")}` },
      }
    );

    if (!response.ok) {
      message.error(`Erro ao buscar dados: ${response.statusText}`);
      resetAllFieldsExceptOne(form, "document_type");
      setResponseData(false);
      return;
    }

    const data = await response.json();
    console.log("Dados recebidos:", data);

    if (data && data.salesWithItems && data.salesWithItems.length > 0) {
      const sale = data.salesWithItems[0];

      // Map items with their VAT types
      const itemsWithVatTypes = sale.items.map((item: any) => ({
        ...item,
        // If activeIva exists, override VAT settings
        iva: activeIva !== null ? activeIva : item.iva,
        iva_type: activeIva !== null ? 'jusante' : item.iva_type || 'jusante',
      }));

      // Update VAT types in state
      const newVatTypes = itemsWithVatTypes.reduce((acc: any, item: any) => ({
        ...acc,
        [item.code]: item.iva_type
      }), {});
      setItemVatTypes(newVatTypes);

      // Set form values with processed items
      const { emissionDate, document_type, ...remainingValues } = sale;
      form.setFieldsValue({
        ...remainingValues,
        items: itemsWithVatTypes,
        emissionDate: dayjs(sale.emission_date)
      });

      // Update other states
      setItemToPrint(itemsWithVatTypes);
      calculateSummary(itemsWithVatTypes);
      setDataToPrint(sale);
      setItemId(sale.id);
      setResponseData(true);
    } else {
      message.warning("Nenhum dado encontrado para este número de documento.");
      setResponseData(false);
      return;
    }
  } catch (error) {
    console.error("Erro ao buscar dados:", error);
    message.error("Erro ao buscar dados. Verifique a conexão com o servidor.");
    setResponseData(false);
    return;
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {

    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          setUser(decodedUser.nome);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  // Função de mudança no valor
  const handleValueChange = (newValue: number | null) => {
    console.log(newValue)
    console.log(documentTypeSelected);
    if (newValue === null) return; // Garante que não opere em valores inválidos
    setValue(newValue); 
    setNextNumber(newValue); // Atualiza o estado local
    fetchData(newValue, documentTypeSelected,companyId); // Faz o fetch
    setFormValues(form.getFieldsValue());
    console.log()
  };

  const handleFetch = async (value: string) => {
    if (!value) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${URL_BASE}/vendasbynumber/${documentNumber}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user")}`, // Adiciona o token se necessário
          },
        }
      );
      if (!response.ok) {
        throw new Error("Erro ao buscar documento.");
      }
      const data = await response.json();
      console.log("Dados encontrados:", data);
    } catch (error) {
      console.error("Erro:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDocumentNumber(value);

    // Debounce ou fetch direto (simplesmente chame handleFetch aqui).
    const timeout = setTimeout(() => handleFetch(value), 500);
    return () => clearTimeout(timeout);
  };

  const fetchSeries = async (id:any) => {
    try {
      console.log("Buscando séries para userId:", userId);
      const res = await fetch(`${URL_BASE}/series/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Serie[] = await res.json();
        setSeries(data);
        console.log("Séries carregadas:", data);
      } else {
        throw new Error("Erro ao buscar séries");
      }
    } catch (error) {
      console.error("Erro em fetchSeries:", error);
    }
  };
  const fetchNextCodigo = async (id: any, document_typeSelected: string) => {
    try {
      console.log("Buscando séries para userId:", companyId);

      const res = await fetch(
        `${URL_BASE}/autocodeVendas/${id}/${document_typeSelected}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user")}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        console.log(data);
        // Define o próximo código no formulário
        form.setFieldValue("document_number", data.nextCode);
        console.log(data.nextCode);
        setNextNumber(data.nextCode);

        console.log(`Próximo código: ${data.nextCode}`);
      } else {
        // Tratamento do erro com mensagem personalizada
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao buscar o próximo código.");
      }
    } catch (error: any) {
      console.error("Erro em códigos:", error);

      // Mostra a mensagem de erro para o usuário
      message.error(
        error.message || "Erro desconhecido ao carregar os códigos."
      );
    }
  };

  
useEffect(() => {
  const companyData = localStorage.getItem("companyData");
  if(token) {
    try {
      const decodedUser: DecodedToken = decode(token) as DecodedToken;
      console.log("ooooooooo",decodedUser);
      console.log(decodedUser.isAdmin)
      if(decodedUser.isAdmin===false){
        setUser(decodedUser.nome);  
                 setUserId(decodedUser.id);
                 setCompanyId(decodedUser.empresa.id);
                 setPrintData(decodedUser.empresa);
                 fetchSeries(decodedUser.empresa.id);
       
      }else{
        if(companyData){
                 
          const companyDataJson = JSON.parse(companyData);
          console.log("dados",companyDataJson)
          console.log(companyDataJson)

          setUserId(null);
          setUser("admin");
          setPermissionCreate(true);
          setPermissionEdit(true);
          setPermissionView(true);
  
          setCompanyId(companyDataJson.id);
          setPrintData(companyDataJson);
       //   setLogo(companyDataJson.logosssstipoUrl);

      fetchSeries(companyDataJson.id);
          return;
        }
        
      }
    } catch (error) {
      console.error("Error decoding token:", error);
    }
  }
}, [token]);
 

  useEffect(() => {
    if (!companyId) {
      console.log(
        "userId não disponível. Requisições de dados não serão feitas."
      );
      return;
    }

    const fetchData = async () => {
      try {
        console.log("Iniciando busca de dados para userId:", userId);
        const clientsResponse = await fetch(
          `${URL_BASE}/clientes/${companyId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
          }
        );
        console.log(
          "Requisição para clientes:",
          `${URL_BASE}/clientes/${companyId}`
        );
        if (!clientsResponse.ok) {
          throw new Error("Erro ao buscar clientes");
        }
        const clientsData: Client[] = await clientsResponse.json();
        setClients(clientsData);
        console.log(clients);
        console.log("Clientes obtidos:", clientsData);

        const articlesResponse = await fetch(
          `${URL_BASE}/articlesbyuser/${companyId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
          } 
        );
        console.log(
          "Requisição para artigos:",
          `${URL_BASE}/articlesbyuser/${companyId}`
        );
        if (!articlesResponse.ok) {
          throw new Error("Erro ao buscar artigos");
        }
        const articlesData: Article[] = await articlesResponse.json();
        setArticles(articlesData);
        console.log("Artigos obtidos:", articlesData);
        const warehousesResponse = await fetch(
          `${URL_BASE}/armazens/${companyId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
          }
        );
        console.log(
          "Requisição para armazéns:",
          `${URL_BASE}/armazens/${companyId}`
        );
        if (!warehousesResponse.ok) {
          throw new Error("Erro ao buscar armazéns");
        }
        const warehousesData: Armazem[] = await warehousesResponse.json();
        setWarehouseOptions(warehousesData);
        console.log("Armazéns obtidos:", warehousesData);

        const seriesResponse = await fetch(`${URL_BASE}/series/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        });
        console.log(
          "Requisição para séries:",
          `${URL_BASE}/series/${companyId}`
        );
        if (!seriesResponse.ok) {
          throw new Error("Erro ao buscar séries");
        }

        const fetchVendas = await fetch(`${URL_BASE}/vendas/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        });
        console.log(
          "Requisição para séries:",
          `${URL_BASE}/series/${companyId}`
        );
        if (!fetchVendas.ok) {
          throw new Error("Erro ao buscar séries");
        }
        const vendas = await fetchVendas.json();
        const vendasSorted = vendas.salesWithItems.sort(
          (a: any, b: any) => b.id - a.id
        ); // Ordenação decrescente por 'id'
        console.log(vendas);
        // Atualizando os estados com os dados ordenados
        setDocuments(Array.isArray(vendasSorted) ? vendasSorted :[]);
        setFilteredData(Array.isArray(vendasSorted) ? vendasSorted :[]);
        console.log(vendas.salesWithItems);

        console.log(vendas);
      } catch (error: unknown) {
        setDocuments([])
        if (error instanceof Error) {
          console.error("Erro ao buscar dados:", error.message);
         
        } else {
          console.error("Erro desconhecido ao buscar dados:", error);
          message.error(
            "Ocorreu um erro desconhecido. Por favor, tente novamente.",
            3
          );
        }
      }
    };

    fetchData();
  }, [companyId]);

 
  const loadDocuments = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/vendas/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao carregar os armazéns");
      const data = await response.json();

      const sortedData = documents.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'

      // Atualizando os estados com os dados ordenados
      setDocuments(sortedData);
      console.log("vendasss");
      console.log(data);
      setFilteredData(sortedData); // Inicializa o estado filtrado com todos os dados
    } catch (error) {
      console.error("Erro ao carregar os armazéns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [companyId]);
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    setFilteredData(
      documents.filter(
        ({ client_name, document_number, document_type }: any) =>
          client_name.toLowerCase().includes(lowerCaseValue) ||
          document_number.toLowerCase().includes(lowerCaseValue) ||
          document_type.toLowerCase().includes(lowerCaseValue)
      )
    );
  };
  const handleClientSearch = (value: string) => {
    const client = clients.find((c) => c.codigo === value);
    if (client) {
      form.setFieldsValue({
        nome: client.nome,
        distrito: `${client.provincia}, ${client.cidade}, ${client.bairro}, ${client.numero}`,
        nuit: client.nuit || "",
        tipo_pagamento: client.tipo_pagamento,
        forma_pagamento: client.forma_pagamento,
      });
      console.log("Cliente selecionado:", client);
    } else {
      form.resetFields(["nome", "distrito", "nuit", "tipo_pagamento", "forma_pagamento"]);
      message.warning(
        language === "pt"
          ? "Cliente não encontrado. Por favor, selecione um cliente válido."
          : "Client not found. Please select a valid client."
      );
    }
  };

  const fetchArmazens = async () => {
    try {
      console.log("Buscando armazéns para userId:", userId);
      const res = await fetch(`${URL_BASE}/armazens/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Armazem[] = await res.json();
        setArmazens(data);
        console.log("Armazéns carregados:", data);
      } else {
        throw new Error("Erro ao buscar armazéns");
      }
    } catch (error) {
      console.error("Erro em fetchArmazens:", error);
    }
  };

  const calculateSummary = (items: any[] = []) => {
  try {
    if (!Array.isArray(items)) {
      return {
        merchandise: 0,
        iva: 0,
        discount: 0,
        total: 0
      };
    }

    const summaryData = items.reduce(
      (acc, item) => {
        if (!item || typeof item !== 'object') {
          return acc;
        }

        const quantity = Number(item?.quantity) || 0;
        const unitPrice = Number(item?.unit_price) || 0;
        const itemIvaRate = (item?.iva ? Number(item.iva) : 0) / 100;
        const itemDiscount = (item?.discount ? Number(item.discount) : 0) / 100;
        const itemVatType = item.iva_type || 'jusante';

        let baseValue: number;
        let ivaValue: number;
        let totalWithVAT: number;

        // Calculate total before applying VAT logic
        const subtotal = quantity * unitPrice;

        if (itemVatType === 'jusante') {
          // IVA a Jusante - VAT is added to price
          baseValue = subtotal;
          ivaValue = baseValue * itemIvaRate;
          totalWithVAT = baseValue + ivaValue;
        } else {
          // IVA a Montante - VAT is included in price
          totalWithVAT = subtotal;
          // Extract base value from price that includes VAT
          baseValue = totalWithVAT / (1 + itemIvaRate);
          // Calculate VAT amount as the difference
          ivaValue = totalWithVAT - baseValue;
        }

        // Apply discount to total amount
        const discountValue = totalWithVAT * itemDiscount;

        return {
          merchandise: acc.merchandise + baseValue,
          iva: acc.iva + ivaValue,
          discount: acc.discount + discountValue,
          total: acc.total + (totalWithVAT - discountValue)
        };
      },
      { merchandise: 0, iva: 0, discount: 0, total: 0 }
    );

    setSummary(summaryData);
  } catch (error) {
    console.error('Erro ao calcular resumo:', error);
    setSummary({
      merchandise: 0,
      iva: 0,
      discount: 0,
      total: 0
    });
  }
};

  const getAllDrafts = (): Array<{
    id: string;
    name: string;
    data: FormValues;
  }> => {
    const drafts = localStorage.getItem("salesFormDrafts");
    return drafts ? JSON.parse(drafts) : [];
  };
  const saveNewDraft = (data: FormValues) => {
    const drafts = getAllDrafts();
    const newDraft = {
      id: Date.now().toString(),
      name: `Rascunho - ${moment().format("DD/MM/YYYY HH:mm")}`,
      data,
    };
    drafts.push(newDraft);
    localStorage.setItem("salesFormDrafts", JSON.stringify(drafts));
    message.success("Rascunho salvo com sucesso!", 3);
  };
  const deleteDraft = (id: string) => {
    let drafts = getAllDrafts();
    drafts = drafts.filter((draft) => draft.id !== id);
    localStorage.setItem("salesFormDrafts", JSON.stringify(drafts));
    message.success("Rascunho excluído com sucesso!", 3);
    // Atualizar a lista de rascunhos exibida no Drawer, se aberto
    if (isViewDraftVisible) {
      setDraftData(drafts.length > 0 ? drafts : null);
    }
  };

  const saveDraftFunc = () => {
    const values = form.getFieldsValue();
    saveNewDraft(values);
  };

  const viewDraft = () => {
    const drafts = getAllDrafts();
    if (drafts.length > 0) {
      setDraftData(drafts);
      setIsViewDraftVisible(true);
    } else {
      message.info("Nenhum rascunho encontrado para visualizar.", 3);
    }
  };


  useEffect(() => {
        const token = localStorage.getItem("user");
         const companyData = localStorage.getItem("companyData");
         const storedLogo = localStorage.getItem('logoImage');
         if (storedLogo) {
          setLogo(storedLogo);
          console.log(storedLogo);
         }
    const drafts = getAllDrafts();
    if (drafts.length > 0) {
      Modal.confirm({
        title: "Rascunhos Encontrados",
        content: "Deseja visualizar os rascunhos salvos?",
        onOk: () => {
          setDraftData(drafts);
          setIsViewDraftVisible(true);
          calculateSummary(drafts[0].data.items || []);
          message.success("Rascunhos carregados com sucesso!", 3);
        },
        onCancel: () => {},
      });
    }
  }, []);

// Modify the onFinish function to handle both saving and printing
const onFinish = async (values: any) => {
  Modal.confirm({
    title: "Confirmação de documento",
    content: (
      <div>
        <p>Merchandise/Serviço: {summary.merchandise.toFixed(2)} MZN</p>
        <p>IVA: {summary.iva.toFixed(2)} MZN</p>
        <p>Desconto: {summary.discount.toFixed(2)} MZN</p>
        <p>Total: {summary.total.toFixed(2)} MZN</p>
      </div>
    ),
    onOk: async () => {
      setLoading(true);
      try {
        if (!values.items || !Array.isArray(values.items) || values.items.length === 0) {
          message.error('Adicione pelo menos um item');
          return;
        }

        const payload = {
          saleData: {
            document_type: values.document_type,
            series: serie?.ano,
            client_code: values.client_code,
            emission_date: moment(values.emissionDate).format('YYYY-MM-DD'),
            payment_condition: values.tipo_pagamento || '30 dias',
            loading_location: values.loading_location || 'Padrão',
            unloading_location: values.unloading_location || 'Padrão',
            document_number: values.document_number || NextNumber,
            cambio: values.exchange_rate, // Incluindo o campo "Câmbio"
            observacoes: values.observations, // Incluindo o campo "Observações"
            total: summary.total,
            iva_total: summary.iva,
            forma_pagamento: values.forma_pagamento,
            tipo: values.tipo_artigo
          },
          items: values.items.map((item: any) => ({
            code: item.code || '',
            descricao: item.descricao || '',
            quantity: Number(item.quantity) || 0,
            unit_price: Number(item.unit_price) || 0,
            medida: item.medida || '',
            discount: Number(item.discount) || 0,
            iva: Number(item.iva) || 0,
            iva_type: activeIva !== null ? 'jusante' : item.iva_type || 'jusante',
            tipo_artigo: item.tipoArtigo,
          })),
          userId,
          companyId
        };

        const response = await fetch(`${URL_BASE}/criardocumenmtos`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('user')}`
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          message.success('Documento guardado com sucesso!');
          
          // Reset form and get next document number
          form.resetFields();
          fetchNextCodigo(companyId, documentTypeSelected);
        } else {
          throw new Error('Erro ao salvar documento');
        }
      } catch (error) {
        console.error('=== ERRO NA SUBMISSÃO ===');
        console.error(error);
        message.error(`Erro ao salvar o documento: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      } finally {
        setLoading(false);
      }
    }
  });
};

  const handleSubmitFailed = (errorInfo: any) => {
    // Exibe uma mensagem de erro global
    message.error("Por favor, preencha todos os campos obrigatórios!");
    console.log("Erro de validação:", errorInfo);
    return;
  };
  const onDelete = async (saleId: any) => {
    
    Modal.confirm({
      title: "Confirmação de Exclusão",
      content: (
        <div>
          <p>Tem certeza de que deseja excluir a venda com ID: {saleId}?</p>
          <p>Essa ação não pode ser desfeita.</p>
        </div>
      ),
      onOk: async () => {
        setLoading(true);
        try {
          console.log("Iniciando exclusão para saleId:", saleId);

          // Enviar requisição DELETE para o backend
          const response = await fetch(`${URL_BASE}/deletarvenda/${saleId}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
          });

          console.log("Resposta do backend:", response);

          if (response.ok) {
            
            message.success("Venda excluída com sucesso!", 3);

            // Atualizar o estado de documentos e dados filtrados
            setDocuments((prevData: any) => {
              const updatedList = prevData.filter(
                (item: any) => item.id !== saleId
              );
              const sortedData = updatedList.sort(
                (a: any, b: any) => b.id - a.id
              ); // Ordenação decrescente
              setFilteredData(sortedData); // Atualiza os dados filtrados
              return sortedData; // Retorna os dados atualizados
            });
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "Erro ao excluir a venda.");
          }
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Erro ao excluir a venda:", error.message);
            message.error("Ocorreu um erro ao excluir a venda.", 3);
          } else {
            console.error("Erro desconhecido ao excluir a venda:", error);
            message.error("Ocorreu um erro desconhecido.", 3);
          }
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const onClickConfirm = async () => {
    Modal.confirm({
      title: "Confirmação de Atualização da Venda",
      content: (
        <div>
          <p>Merchandise/Serviço: {summary.merchandise.toFixed(2)} MZN</p>
          <p>IVA: {summary.iva.toFixed(2)} MZN</p>
          <p>Desconto: {summary.discount.toFixed(2)} MZN</p>
          <p>Total: {DecimalMzn(summary.total)} MZN</p>
        </div>
      ),
      onOk: async () => {
        setLoading(true);
        try {
          // Obter valores do formulário
          const values = form.getFieldsValue();
          console.log(values);

          // Preparar os dados para envio
          const Data = {
            saleData: {
              document_number: values?.document_number,
              document_type: values?.document_type,
              series: serie?.ano,
              client_code: values?.client_code,
              payment_condition: values?.paymentCondition,
              loading_location: values?.loadingLocation,
              emission_date: values?.emissionDate,
              user_id: userId,
              total: summary.total,
              iva_total: summary.iva,
            },
            empresa_id: companyId,
            user_id: userId,
            items: values?.items.map((item) => ({
              code: item.code,
              descricao: item.descricao,
              warehouse: item.warehouse,
              batch: item.batch,
              quantity: Number(item.quantity) || 0,
              unit_price: Number(item.unit_price) || 0,
              medida: item.medida,
              discount: Number(item.discount) || 0,
              iva: Number(item.iva) || 0,
            })),
            paymentCondition: values?.paymentCondition,
            loadingLocation: values?.loadingLocation,
            unloadingLocation: values?.unloadingLocation,
            emissionDate: moment().toISOString(),
          };

          console.log("Dados para envio de atualização:", Data);

          // Enviar os dados para o backend
          const response = await fetch(
            `${URL_BASE}/atualizardocumento/${itemId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
              },
              body: JSON.stringify(Data),
            }
          );

          console.log("Resposta do backend:", response);

          if (response.status === 200) {
            message.success("Documento atualizado com sucesso!", 3);

            // Atualizar a tabela
            setDocuments((prevData: any) => {
              const updatedList = prevData.map((item: any) =>
                item.id === itemId ? { ...item, ...Data.saleData } : item
              );
              const sortedData = updatedList.sort(
                (a: any, b: any) => b.id - a.id
              ); // Ordenação decrescente
              setFilteredData(sortedData); // Atualiza os dados filtrados
              return sortedData; // Retorna os dados atualizados
            });

            // Resetar o formulário e o resumo
            form.resetFields();
            fetchNextCodigo(companyId, documentTypeSelected);
            setSummary({
              merchandise: 0,
              iva: 0,
              discount: 0,
              total: 0,   
            });
            console.log("Formulário resetado e resumo resetado.");
          }
          if (response.status === 400) {
            const dar = await response.json();
            message.error(`${dar.message}`);
            console.log(dar);
            return;
          }
          if(response.status===500){
            const dar = await response.json();
            message.error(`${dar.message}`);
            console.log(dar);
            return;
          }
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Erro ao atualizar o documento:", error.message);
            message.error("Ocorreu um erro ao atualizar o documento.", 3);
          } else {
            console.error("Erro desconhecido ao atualizar o documento:", error);
            message.error("Ocorreu um erro desconhecido.", 3);
          }
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const editVendas = async (record: any, options: any, timeout: number) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    setDataToPrint(record);
    try {
      console.log("Iniciando busca de dados para venda:", record.id);

      // Requisição para obter os itens da fatura
      const response = await fetch(`${URL_BASE}/ItensFatura/${record.id}`, {
        ...options, // Inclui opções personalizadas
        signal: controller.signal, // Adiciona o sinal do AbortController
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          ...options?.headers, // Mescla os cabeçalhos adicionais, se houver
        },
      });

      clearTimeout(id); // Cancela o timeout se a requisição for concluída
      setItemId(record.id);
      console.log(
        "Requisição para itens:",
        `${URL_BASE}/ItensFatura/${record.id}`
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar itens da fatura");
      }

      const itemsData = await response.json();
      console.log("Itens obtidos:", itemsData);
      setItemToPrint(itemsData);
      // Mapeando os dados para o formato esperado
      const items = itemsData.map((article: SaleItem) => ({
        key: article.id,
        code: article.code,
        descricao: article.descricao,
        unit_price: Number(article.unit_price) || 0,
        batch: article.batch || "",
        quantity: 1, // Quantidade padrão
        medida: article.medida,
        discount: 0, // Desconto padrão
        iva: Number(article.iva) || 0,
      }));

      // Atualizando o estado e o formulário
      setEditVendas(record);
      setItemId(record.id);
      form.setFieldsValue({ ...record, items });

      console.log("Formulário preenchido com sucesso:", { ...record, items });
    } catch (error) {
      if (error instanceof Error) {
        console.error("Erro ao carregar dados:", error.message);
        message.error(error.message); // Exibe a mensagem de erro
      } else {
        console.error("Erro inesperado:", error);
        message.error("Erro desconhecido ocorreu."); // Mensagem genérica
      }
    } finally {
      clearTimeout(id); // Certifica-se de limpar o timeout
    }
  };

  const Novo = () => {
    form.resetFields();
    fetchNextCodigo(companyId, documentTypeSelected);
    setResponseData(false);
  };
  // Menu para "Outras Funções"
  const menu = (
    <Menu>
      <Menu.Item key="1">Desbloquear</Menu.Item>
      <Menu.Item key="2">Converter</Menu.Item>
      <Menu.Item key="3">Estornar</Menu.Item>
    </Menu>
  );

  const draftColumns: ColumnsType<Item> = [
    {
      title: "Art.",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "Desc.",
      dataIndex: "descricao",
      key: "descricao",
    },
    {
      title: "Lote",
      dataIndex: "batch",
      key: "batch",
    },
    {
      title: "Qtd.",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "P. Unit. (MZN)",
      dataIndex: "unit_price",
      key: "unit_price",
    },
    {
      title: "Med.",
      dataIndex: "medida",
      key: "medida",
    },
    {
      title: "Desc. (%)",
      dataIndex: "discount",
      key: "discount",
    },
    {
      title: "IVA",
      dataIndex: "iva",
      key: "iva",
      render: (_: any, record: any) => (
        <div>
          <Form.Item
            name={[record.name, "iva"]}
            fieldKey={[record.fieldKey, "iva"]}
            initialValue={activeIva !== null ? activeIva : record.iva}
          >
            <Input
              type="number"
              min="0"
              max="100"
              className="border-darkBlue-500"
              disabled={activeIva !== null}
              style={{ width: 70 }}
              suffix="%"
            />
          </Form.Item>
          <small style={{ color: '#666', fontSize: '11px' }}>
            {activeIva !== null ? 'IVA em vigor' : 
              (record.iva_type === 'incluido' ? 'IVA incluído' : 'IVA adicionado')}
          </small>
        </div>
      ),
    }
  ];
  
  const handleRowClick = (record: any) => {
    console.log(record);
    editVendas(record, { method: "GET" }, 5000); // Função para editar vendas
    setShowUpdateButton(true); // Exibe botão de atualização
    setSelectedCompras(record); // Salva o registro selecionado
  };
  const data = [
    {
      key: "1",
      description: "Base (s/IVA)",
      value: `${DecimalMzn(summary.merchandise)}`, // Base value without VAT
    },
    {
      key: "2",
      description: "IVA (variado)",
      value: `${DecimalMzn(summary.iva)}`,
    },
    {
      key: "3",
      description: "Desconto",
      value: `${DecimalMzn(summary.discount)}`,
    },
    {
      key: "4",
      description: <strong>Total</strong>,
      value: <strong>{DecimalMzn(summary.total)}</strong>,
    },
  ];
  const columns = [
    {
      title: "Descrição",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Valor",
      dataIndex: "value",
      key: "value",
    },
  ];
  const values = form.getFieldsValue();
  const emissionDate = values.emissionDate ? dayjs(values.emissionDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');

 const printORsave = async () => {
  console.log(responseData);

  // Get the current form values
 
  if (responseData === true) {
    // Print existing data with date
    printFormData(
      itemToPrint, 
      dataToPrint, 
      user, 
      printData, 
      logo, 
      NextNumber,
      serie?.ano,
      summary.iva,
      summary.discount,
      summary.total,
      emissionDate // Add emission date
    );
    return;
  } else {
    try {
      setPrintActive(true);
      const values = form.getFieldsValue();
      await onFinish(values);
      
      // Print new data with date
      printFormData(
        itemToPrint, 
        dataToPrint, 
        user, 
        printData, 
        logo, 
        NextNumber,
        serie?.ano,
        summary.iva,
        summary.discount,
        summary.total,
        emissionDate // Add emission date
      );
    } catch (error) {
      setLoading(false);
      return;
    }
    setLoading(false);
    return;
  }
};

// Adicione estes estados no início do componente
const [selectedDocumentType, setSelectedDocumentType] = useState<string>("VD"); // Documento padrão
const [headerTitle, setHeaderTitle] = useState<string>("Venda a Dinheiro"); // Título padrão

// Atualize a função handleDocumentTypeChange
const handleDocumentTypeChange = async (value: string) => {
    setSelectedDocumentType(value);
    
    // Define o título do cabeçalho baseado no tipo de documento
    switch(value) {
        case "VD":
            setHeaderTitle("Venda a Dinheiro");
            break;
        case "Factura":
            setHeaderTitle("Factura");
            break;
        case "Proforma":
            setHeaderTitle("Factura Proforma");
            break;
        case "Factura-VD":
            setHeaderTitle("Factura/Recibo");
            break;
        case "Guia de Marcha":
            setHeaderTitle("Guia de Marcha");
            break;
        case "Nota de Credito":
            setHeaderTitle("Nota de Crédito");
            break;
        case "Nota de Debito":
            setHeaderTitle("Nota de Débito");
            break;
        case "Encomenda":
            setHeaderTitle("Encomenda");
            break;
        default:
            setHeaderTitle("Venda a Dinheiro");
    }

    if(value === 'VD'){
        setSelectedVd(true);
    } else {
        setSelectedVd(false);
    }
    
    setDocumentTypeselected(value);
    fetchNextCodigo(companyId, value);
};

  // Adicionar validação de estoque antes da venda
const validateStock = async (items: Item[]) => {
    try {
      setLoading(true);
      const response = await fetch(`${URL_BASE}/validate-stock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem("user")}`
        },
        body: JSON.stringify(items)
      });
      
      if (!response.ok) {
        const data = await response.json();
        message.error(data.message || 'Erro ao validar estoque');
        return false;
      }
      return true;
    } catch (error) {
      message.error('Erro ao validar estoque');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Adicionar ao handleSubmit
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const formValues = form.getFieldsValue();
      const items: Item[] = formValues.items || [];
      
      // Validações básicas
      if (!items.length) {
        message.error('Adicione pelo menos um item');
        return;
      }

      const stockIsValid = await validateStock(items);
      if (!stockIsValid) return;

      // Confirmação antes de finalizar
      Modal.confirm({
        title: 'Confirmar Venda',
        content: 'Deseja finalizar esta venda?',
        onOk: async () => {
          await onFinish(formValues);
          localStorage.removeItem(draftKey);
          message.success('Venda realizada com sucesso!');
        }
      });
    } finally {
      setLoading(false);
    }
  };

  // Declare estados para as permissões
const [permissionCreate, setPermissionCreate] = useState(false);
const [permissionEdit, setPermissionEdit] = useState(false);
const [permissionView, setPermissionView] = useState(false);

useEffect(() => {
  const token = localStorage.getItem("user");
  if (token) {
    try {
      const decodedUser: DecodedToken = decode(token) as DecodedToken;
      if (decodedUser.permissions && decodedUser.permissions.vendas) {
        const { create, edit, view } = decodedUser.permissions.vendas;
        setPermissionCreate(!!create);
        setPermissionEdit(!!edit);
        setPermissionView(!!view);
      }
    } catch (error) {
      console.error("Erro ao decodificar token:", error);
    }
  }
}, []);

// Calcular quais botões ficam desabilitados
let disableNew = true;
let disableSave = true;
let disableUpdate = true;
let disableCancel = true;
let disablePrint = true;

// Se tiver somente create
if (permissionCreate && !permissionEdit && !permissionView) {
  disableNew = false;
  disableSave = false;
  disablePrint = false;
}

// Se tiver somente edit
if (!permissionCreate && permissionEdit && !permissionView) {
  disableUpdate = false;
  disablePrint = false;
}

// Se tiver somente view
if (!permissionCreate && !permissionEdit && permissionView) {
  disablePrint = false;
}

// Se tiver create, edit e view todos true
if (permissionCreate && permissionEdit && permissionView) {
  disableNew = false;
  disableSave = false;
  disableUpdate = false;
  disableCancel = false;
  disablePrint = false;
}

useEffect(() => {
    // Define VD como valor padrão ao carregar o componente
    setSelectedDocumentType("VD");
    setHeaderTitle("Venda a Dinheiro");
    if (companyId) {
        fetchNextCodigo(companyId, "VD");
    }
}, [companyId]);

const [activeIva, setActiveIva] = useState<number | null>(null);

const fetchActiveIva = async () => {
  try {
    const response = await fetch(`${URL_BASE}/ivas/active/${companyId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('user')}`,
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        // Nenhum IVA em vigor encontrado - isso é OK
        return;
      }
      throw new Error('Failed to fetch active IVA');
    }

    const data = await response.json();
    if (data && data.taxa) {
      setActiveIva(Number(data.taxa));
      
      // Update all existing items with active IVA
      const currentItems = form.getFieldValue('items') || [];
      const updatedItems = currentItems.map((item: any) => ({
        ...item,
        iva: Number(data.taxa)
      }));
      
      form.setFieldsValue({ items: updatedItems });
      calculateSummary(updatedItems);
    }
  } catch (error) {
    console.error('Error fetching active IVA:', error);
    message.error(
      language === "pt" 
        ? 'Erro ao buscar IVA em vigor' 
        : 'Error fetching active VAT'
    );
  }
};

// Add to useEffect to fetch when component mounts or companyId changes
useEffect(() => {
  if (companyId) {
    fetchActiveIva();
  }
}, [companyId]);

useEffect(() => {
  fetchActiveIva();
  if (activeIva !== null) {
    message.info(
      language === "pt" 
        ? `IVA em vigor: ${activeIva}%` 
        : `Active VAT: ${activeIva}%`
    );
  }
}, [activeIva, language]);

// Add state for tracking individual item VAT types
const [itemVatTypes, setItemVatTypes] = useState<{[key: string]: 'incluido' | 'jusante'}>({});

const handleArticleSelect = (value: string, index: number) => {
  const article = articles.find((a) => a.codigo === value);
  const items = form.getFieldValue("items") || [];
  
  if (article) {
    const updatedItem = {
      code: article.codigo,
      descricao: article.descricao,
      unit_price: Number(article.preco_venda) || 0,
      medida: article.medida,
      batch: article.descricao_lote || "",
      quantity: 1,
      // Use activeIva if it exists, otherwise use article's VAT
      iva: activeIva !== null ? activeIva : Number(article.iva) || 0,
      // Keep article's VAT type if activeIva is null
      iva_type: activeIva !== null ? 'jusante' : article.iva_type,
      discount: 0,
      tipo_artigo: article.tipo_artigo
    };

    // Store VAT type in state
    setItemVatTypes(prev => ({
      ...prev,
      [article.codigo]: activeIva !== null ? 'jusante' : article.iva_type
    }));

    items[index] = { ...items[index], ...updatedItem };
    form.setFieldsValue({ items });
    calculateSummary(items);
  }
};

  return (
    <ErpLayout>
      <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
      {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
        <div className="min-h-screen flex flex-col md:p-14 px-">
        <div className=" flex ">
          <div className=" md:w-[75%] w-full ">
          {activeIva !== null && (
                                          <div className="col-span-1 flex items-center">
                                            <Tag color="blue">
                                              {language === "pt" 
                                                ? `IVA em vigor: ${activeIva}%` 
                                                : `Active VAT: ${activeIva}%`}
                                            </Tag>                           
                                          </div>
                                        )}  
          <BuscarSerieEmVigor onSerieCarregada={handleSerieCarregada} />
          <Spin spinning={loading} tip={language === "pt" ? "Carregando ..." : "Loading ..."}>
              
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              onFinishFailed={handleSubmitFailed}
              initialValues={{
                documentNumber: documentNumber,
                emissionDate: moment(),
                items: [
                  {
                    code: "",
                    quantity: 1,
                    unit_price: 0,
                    discount: 0,
                    iva: 0,
                  },
                ],
              }}
              onValuesChange={(changedValues, allValues) => {
                calculateSummary(allValues.items || []);
                console.log(changedValues);
              }}
            >
              <div className=" bg-gray-50 md:p-5 p-2 rounded-lg">
                {/* Adicione esta div para o título */}
                <div className="mb-4">
  {/* Existing title div */}
  <div className="text-xl font-bold text-center">
    {headerTitle}
  </div>
  
  {/* Add active IVA display */}

</div>
  <div className="flex justify-between mb-6">
                 
                  <div className=" sm:grid-cols-5 sm:gap-5 w-full   md:flex gap-5 flex-wrap ">
                    <Button
                      type="default"
                      icon={<FileAddOutlined />}
                      onClick={Novo}
                      disabled={disableNew}
                    >
                      <div className=" hidden md:block"> {language === "pt" ? "Novo" : "New"}</div>
                    </Button>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      loading={loading}
                      htmlType="submit"
                      style={{
                        borderRadius: "6px",
                        backgroundColor: "#1890ff",
                        borderColor: "#1890ff",
                      }}
                      disabled={disableSave} // Define como desabilitado se responseData for falsy
                    >
                      <div className=" hidden md:block"> {language === "pt" ? "Guardar" : "Save"}</div>
                    </Button>

                    <Button
                      type="primary"
                      onClick={onClickConfirm}
                      icon={<EditOutlined />}
                      disabled={disableUpdate}
                    >
                      <div className=" hidden md:block"> {language === "pt" ? "Atualizar" : "Update"}</div>
                    </Button>
                    <Button
                      type="dashed"
                      onClick={() => onDelete(itemId)}
                      icon={<DeleteOutlined />}
                      disabled={disableCancel}
                    >
                      <div className=" hidden md:block"> {language === "pt" ? "Anular" : "Cancel"}</div>
                    </Button>
                    <div className=" hidden md:flex gap-5">
                      <Button type="default" onClick={saveDraftFunc}>
                        {language === "pt" ? "Salvar como Rascunho" : "Save as Draft"}
                      </Button>
                      <Button
                        type="default"
                        icon={<FileSearchOutlined />}
                        onClick={viewDraft} // Chamar função de visualizar rascunhos
                      >
                        {language === "pt" ? "Visualizar Rascunhos" : "View Drafts"}
                      </Button>
                    </div>
                  </div>

                  <div className=" md:block hidden">
                    <Dropdown overlay={menu}>
                      <Button className="bg-darkBlue-500 hover:bg-darkBlue-600">
                       {language === "pt" ? "Outras Funções" : "Other Functions"} <DownOutlined />
                      </Button>
                    </Dropdown>
                  </div>
                </div>
                <Tabs defaultActiveKey="1" type="card" className="mb-6">
                  <TabPane tab={language === "pt" ? "Documento" : "Document"} key="1">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                        <Form.Item
            name="document_type"
            label={language === "pt" ? "Tipo Doc." : "Doc Type"}
            className="col-span-1"
            rules={[
                {
                    required: true,
                    message:
                        language === "pt" ? "Por favor, selecione o tipo de documento." : "Please, select the document type.",
                },
            ]}
            style={{ width: "100%" }}
            initialValue="VD" // Define VD como valor padrão
        >
            <Select<string>
                placeholder={language === "pt" ? "Selecione o tipo de documento" : "Select the document type"}
                className="text-darkBlue-700"
                dropdownClassName="bg-darkBlue-100"
                onChange={handleDocumentTypeChange}
                value={selectedDocumentType}
            >
                <Option value="VD">VD</Option>
                <Option value="Factura">{language === "pt" ? "Factura" : "Invoice"}</Option>
                <Option value="Proforma">Proforma</Option>
                <Option value="Factura-VD">{language === "pt" ? "Factura/Recibo" : "Invoice/Receipt"}</Option>
                <Option value="Guia de Marcha">{language === "pt" ? "Guia de Marcha" : "Waybill"}</Option>
                <Option value="Nota de Credito">
                {language === "pt" ? "Nota de Credito" : "Credit Note"}
                </Option>
                <Option value="Nota de Debito">{language === "pt" ? "Nota de Debito" : "Debit Note"}</Option>
                <Option value="Encomenda">{language === "pt" ? "Encomenda" : "Order"}</Option>
            </Select>
        </Form.Item>

                      {/* 2. Número de Documento */}
                      <Form.Item label={language === "pt" ? "Nº Doc" : "Doc Nº"}>
                        <InputNumber
                          value={NextNumber}
                          onChange={handleValueChange}
                          min={0} // Evita números negativos
                          disabled={loading} // Desabilita enquanto carrega
                          controls={{ upIcon: true ,downIcon: true}} // Customiza os ícones de controle
                        />
                        {loading && <Spin style={{ marginLeft: 10 }} />}
                      </Form.Item>
                      {/* 3. Série */}
                      <Form.Item
                        name="series_name"
                        label={language === "pt" ? "Série" : "Series"}
                        className="col-span-1"
                       
                        style={{ width: "100%" }}
                      >
                          <Input placeholder={ `${serie?.ano}` || ""} disabled={serie !== null} value={serie?.ano || ''} />
                        
                      </Form.Item>

                      <Form.Item
                        label={language === "pt" ? "Data de Emissão" : "Emission Date"}
                        name="emissionDate" // Corrigido nome do campo
                        initialValue={dayjs()} // Define a data inicial corretamente
                        
                      
                      >
                          <DatePicker
                          disabled
      type="date"
                        
      value={dayjs().format('YYYY-MM-DD')}
    />
                      </Form.Item>
                      <Form.Item
  name="exchange_rate"
  label={language === "pt" ? "Câmbio" : "Exchange Rate"}
  className="col-span-1"
  rules={[
    {
      required: true,
      message:
        language === "pt" ? "Por favor, insira o câmbio." : "Please, enter the exchange rate.",
    },
  ]}
>
  <InputNumber
    placeholder={language === "pt" ? "Insira o câmbio" : "Enter the exchange rate"}
    min={0}
    step={0.01}
    style={{ width: "100%" }}
  />
</Form.Item>
                    </div>
                    <Form.List name="items">
                      {(fields: FormListFieldData[], { add, remove }) => {
                        // Obter valores atuais dos itens
                        const items = form.getFieldValue("items") || [];

                        // Criar dataSource combinando fields e items
                        const dataSource = fields.map((field, index) => ({
                          key: field.key,
                          name: field.name,
                          fieldKey: field.fieldKey,
                          ...items[index],
                        }));

                        const column: ColumnsType<any> = [
                          {
                            title: "Art.",
                            dataIndex: "code",
                            key: "code",
                            render: (_: any, record: any, index: number) => (
                              <Form.Item
                              style={{ width: "200px" }}
                                name={[record.name, "code"]}
                                fieldKey={[record.fieldKey, "code"]}
                                rules={[
                                  {
                                    required: true,
                                    message: language === "pt" ? "Campo obrigatório" : "Required Field",
                                  },
                                ]}
                              >
                                <Select<string>
                                  showSearch
                                  style={{ width: '100%' }}
                                  placeholder={language === "pt" ? "Selecionar o artigo" : "Select the article"}
                                  onChange={(value: string) => handleArticleSelect(value, index)}
                                  className="text-darkBlue-700"
                                  dropdownClassName="bg-darkBlue-100"
                                  optionFilterProp="children"
                                  filterOption={handleFilterOption}
                                    
                                    >
                                  {articles.map((article) => (
                                    <Option
                                      key={article.codigo}
                                      value={article.codigo}
                                    >
                                      {`${article.codigo} - ${article.descricao}`}
                                    </Option>
                                  ))}
                                </Select>
                              </Form.Item>
                            ),
                          },
                          {
                            title: "Desc.",
                            dataIndex: "descricao",
                            key: "descricao",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "descricao"]}
                                fieldKey={[record.fieldKey, "descricao"]}
                                rules={[
                                  {
                                    required: true,
                                     message: language === "pt" ? "Descrição é obrigatória" : "Description is required",
                                  },
                                ]}
                              >
                                <Input
                                  className="bg-gray-100 border-darkBlue-500"
                                  placeholder={language === "pt" ? "Descrição do Artigo" : "Article Description"}
                                />
                              </Form.Item>
                            ),
                          },
                          {
                            title: "Lote",
                            dataIndex: "batch",
                            key: "batch",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "batch"]}
                                fieldKey={[record.fieldKey, "batch"]}
                                className="w-32"
                              >
                                <Input
                                  placeholder={language === "pt" ? "Opcional" : "Optional"}
                                  className="border-darkBlue-500"
                                />
                              </Form.Item>
                            ),
                          },
                          {
                            title: "Qtd.",
                            dataIndex: "quantity",
                            key: "quantity",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "quantity"]}
                                fieldKey={[record.fieldKey, "quantity"]}
                              >
                                <Input
                                  type="number"
                                  min="1"
                                  className="border-darkBlue-500"
                                  style={{ width: 70 }}
                                />
                              </Form.Item>
                            ),
                          },
                          {
                            title: language === "pt" ? "P. Unit. (MZN)" : "Unit. Price (MZN)",
                            dataIndex: "unit_price",
                            key: "unit_price",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "unit_price"]}
                                fieldKey={[record.fieldKey, "unit_price"]}
                                rules={[
                                  {
                                    required: true,
                                     message: language === "pt" ? "Preço unitário é obrigatório" : "Unit price is required",
                                  },
                                ]}
                              >
                                <Input
                                  type="number"
                                  step="0.01"
                                  className="border-darkBlue-500"
                                  style={{ width: 120 }}
                                />
                              </Form.Item>
                            ),
                          },
                          {
                            title: "Med.",
                            dataIndex: "medida",
                            key: "medida",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "medida"]}
                                fieldKey={[record.fieldKey, "medida"]}
                                rules={[
                                  {
                                    required: true,
                                    message: language === "pt" ? "Medida é obrigatória" : "Measure is required",
                                  },
                                ]}
                              >
                                <Input
                                  className="border-darkBlue-500"
                                  placeholder={language === "pt" ? "Medida" : "Measure"}
                                />
                              </Form.Item>
                            ),
                          },
                           {
                            title: language === "pt" ? "Desc. (%)" : "Disc. (%)",
                            dataIndex: "discount",
                            key: "discount",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "discount"]}
                                fieldKey={[record.fieldKey, "discount"]}
                                initialValue={0}
                                className="w-24"
                              >
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  className="border-darkBlue-500"
                                />
                              </Form.Item>
                            ),
                          },
                          {
                                                   title: "Armazem",
                                                   dataIndex: "armazem",
                                                   key: "armazem",
                                                   render: (_: any, record: any) => (
                                                     <Form.Item
                                              
                                               name="armazem"
                                               rules={[
                                                 {
                                                   required: false,
                                                   message: language === "pt" ? "Selecione o Armazem!" : "Select the Armazem!",
                                                 },
                                               ]}
                                             >
                                               <Select
                                                 placeholder={language === "pt" ? "Selecione o Armazem" : "Select the Armazem"}
                                                 onChange={(value) => {
                                                   const armazem = armazens.find(
                                                     (f) => f.codigo === value
                                                   );
                                                   if (armazem) {
                                                     form.setFieldsValue({
                                                       loadingLocation: armazem.id,
                                                       nome_do_fornecedor: armazem.descricao,
                                                     });
                                                     console.log("loadLocation selecionado:", armazem);
                                                   } else {
                                                     form.setFieldsValue({
                                                       loadingLocation: comprasEdit?.loadingLocation,
                                                       nome_do_fornecedor: comprasEdit?.loadingLocation,
                                                     });
                                                   }
                                                 }}
                                               >
                                                 {armazens.map((armazem) => (
                                                   <Option key={armazem.id} value={"mmmmmmmm"}>
                                                     {armazem.codigo}
                                                   </Option>
                                                 ))}
                                               </Select>
                                             </Form.Item>
                                                   ),
                                                 },
                          {
                            title: language === "pt" ? "Ação" : "Action",
                            key: "action",
                            render: (_: any, record: any) => (
                              <Button
                                type="link"
                                onClick={() => remove(record.name)}
                                className="text-red-500"
                            style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}
                              >
                               {language === "pt" ? "Remover" : "Remove"}
                              </Button>
                            ),
                          },
                         
                          
                        
                        ];

                        return (
                          <>
                            <Button
                              type="link"
                              onClick={() => add()}
                              icon={<FileAddOutlined />}
                              style={{ marginBottom: "10px" }}
                            >
                            {language === "pt" ? "Adicionar Artigo" : "Add Article"}
                            </Button>

                            <Table
                              dataSource={dataSource}
                              columns={column}
                              pagination={false}
                              rowKey="key"
                              className="mb-4"
                              scroll={{ x: "max-content" }}
                              bordered
                              loading={loading} // Propriedade de loading
                            />

                            <Form.Item></Form.Item>
                          </>
                        );
                      }}
                    </Form.List>
                  </TabPane>
                  <TabPane tab={language === "pt" ? "Dados do Cliente" : "Client Data"} >
                    <div className="grid md:grid-cols-4  grid-cols-1 md:gap-3">
                      {/* 4. Código do Cliente */}
                      <Form.Item
                        name="client_code"
                        label={language === "pt" ? "Cod" : "Code"}
                        rules={[
                          {
                            required: true,
                            message: language === "pt" ? "Código do cliente é obrigatório." : "Client code is required.",
                          },
                        ]}
                        style={{ width: "100%" }}
                      >
                        <Select<string>
                          showSearch
                           placeholder={language === "pt" ? "Selecione o cliente" : "Select the client"}
                          onChange={handleClientSearch}
                          className="text-darkBlue-700"
                          dropdownClassName="bg-darkBlue-100"
                          optionFilterProp="children"
                          filterOption={handleFilterOption}
                        >
                          {clients.map((client) => (
                            
                            <Option key={client.codigo} value={client.codigo}>
                              {`${client.codigo} - ${client.nome}`}{" "}
                              {/* Exibindo o nome do cliente */}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>

                      {/* 5. Nome do Cliente */}
                      <Form.Item
                        name="nome"
                         label={language === "pt" ? "N/Cliente" : "Client Name"}
                        key={"nome"}
                        rules={[
                          {
                            required: true,
                             message: language === "pt" ? "Nome do cliente é obrigatório." : "Client name is required.",
                          },
                        ]}
                        
                        style={{ width: "100%" }}
                      >
                        <Input
                         
                          className="bg-gray-100 border-darkBlue-500"
                          placeholder={language === "pt" ? "Nome do cliente" : "Client name"}
                        />
                      </Form.Item>

                      {/* 6. Morada */}
                      <Form.Item
                        name="distrito"
                         label={language === "pt" ? "Morada" : "Address"}
                        rules={[
                          { required: true,  message: language === "pt" ? "Morada é obrigatória." : "Address is required." },
                        ]}
                        style={{ width: "100%" }}
                      >
                        <Input
                          
                          className="bg-gray-100 border-darkBlue-500"
                        />
                      </Form.Item>

                      {/* 7. NUIT */}
                      <Form.Item
                        name="nuit"
                        label="NUIT"
                        rules={[
                          { required: !selectedVd,  message: language === "pt" ? "NUIT é obrigatória." : "NUIT is required." },
                        ]}
                        style={{ width: "100%" }}
                      >
                        <Input className="bg-gray-100 border-darkBlue-500" />
                      </Form.Item>
                    </div>
                  </TabPane>

                  {/* Tab 3: Condições & Logística */}
                  <TabPane tab={language === "pt" ? "Condições & Logística" : "Conditions & Logistics"} key="3">
                    <div className=" grid grid-cols-2 gap-5">
                  
                    <Form.Item
                         label={language === "pt" ? "Tipo de Pagamento" : "Payment Type"}
                        name="tipo_pagamento"
                      >
                        <Select  placeholder={language === "pt" ? "Selecione o tipo de pagamento" : "Select the payment type"}>
                          <Option value="Pronto pagamento">{language === "pt" ? "Pronto pagamento" : "Cash payment"}</Option>
                           <Option value="15 dias">15 dias</Option>
                          <Option value="30 dias">30 dias</Option>
                          <Option value="45 dias">45 dias</Option>
                        </Select>
                      </Form.Item>

                      <Form.Item
                         label={language === "pt" ? "Forma de Pagamento" : "Payment Method"}
                        name="forma_pagamento"
                      >
                        <Select  placeholder={language === "pt" ? "Selecione a forma de pagamento" : "Select the payment method"}>
                          <Option value="Numerário">{language === "pt" ? "Numerário" : "Cash"}</Option>
                          <Option value="Cartão">{language === "pt" ? "Cartão" : "Card"}</Option>
                          <Option value="Transferência">{language === "pt" ? "Transferência" : "Transfer"}</Option>
                          <Option value="Depósito">{language === "pt" ? "Depósito" : "Deposit"}</Option>
                        </Select>
                      </Form.Item>
     
  
<Form.Item
                        name="loading_location"
                         label={language === "pt" ? "Local Carg." : "Load Loc."}
                       
                      >
                        <Input
                           placeholder={language === "pt" ? "Local de Carregamento" : "Loading Location"}
                          className="border-darkBlue-500"
                        />
                      </Form.Item>
                      <Form.Item
                        name="unloading_location"
                        label={language === "pt" ? "Local Desc." : "Unload Loc."}
                        
                      >
                        <Input
                           placeholder={language === "pt" ? "Local de Descarga" : "Unloading Location"}
                          className="border-darkBlue-500"
                        />
                      </Form.Item>
                    
                      

                    </div>
                  </TabPane>
                  <TabPane tab={language === "pt" ? "Observações" : "Observations"} key="4">
  <div className="grid grid-cols-1 gap-5">
    <Form.Item
      name="observations"
      label={language === "pt" ? "Observações" : "Observations"}
      rules={[
        {
          required: false,
          message:
            language === "pt" ? "Por favor, insira as observações." : "Please, enter the observations.",
        },
      ]}
    >
      <Input.TextArea
        rows={4}
        placeholder={language === "pt" ? "Insira as observações aqui..." : "Enter observations here..."}
      />
    </Form.Item>
  </div>
</TabPane>
                </Tabs>
                {/* Botão de Submissão */}
              </div>
            </Form> 
            </Spin>
          </div>

          <div className="  rounded-lg  px-3  bg-[#1890ff] md:flex hidden items-start">
            <Space>
              <div className="mt-4 w-[100%] p-2  bg-gray-100 rounded-lg">
                <h2 className="text-xl font-bold mb-4">{language === "pt" ? "Resumo" : "Summary"}</h2>{" "}
                {/* Título antes da tabela */}
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false} // Desativar paginação
                  bordered
                  size="large"
                  scroll={{ x: "max-content" }}
                  title={() => (
                    <h3 className="text-lg font-semibold">{language === "pt" ? "Resumo da Compra" : "Purchase Summary"}</h3>
                  )} // Título da Tabela
                />
              </div>
            </Space>
          </div>
        </div>

        {/* Drawer para Visualizar os Rascunhos */}
        <Drawer
          title={language === "pt" ? "Visualizar Rascunhos" : "View Drafts"}
          placement="right"
          onClose={() => setIsViewDraftVisible(false)}
          visible={isViewDraftVisible}
          width={720}
        >
          {draftData && draftData.length > 0 ? (
            <List
              itemLayout="horizontal"
              dataSource={draftData}
              renderItem={(draft) => (
                <List.Item
                  actions={[
                    <Button
                      type="link"
                      onClick={() => {
                        const loadedData = {
                          ...draft.data,
                          emissionDate: draft.data.emissionDate ? dayjs(draft.data.emissionDate) : undefined
                        };
                        form.setFieldsValue(loadedData);
                        calculateSummary(loadedData.items || []);
                        setIsViewDraftVisible(false);
                        message.success(language === "pt" ? "Rascunho carregado com sucesso!" : "Draft loaded successfully!", 3);
                      }}
                    >
                     {language === "pt" ? "Carregar" : "Load"}
                    </Button>,
                    <Popconfirm
                      title={language === "pt" ? "Tem certeza que deseja excluir este rascunho?" : "Are you sure you want to delete this draft?"}
                      onConfirm={() => deleteDraft(draft.id)}
                      okText={language === "pt" ? "Sim" : "Yes"}
                      cancelText={language === "pt" ? "Não" : "No"}
                    >
                      <Button type="link" danger>
                       {language === "pt" ? "Excluir" : "Delete"}
                      </Button>
                    </Popconfirm>,
                  ]}
                >
                  <List.Item.Meta
                    title={draft.name}
                     description={`${language === "pt" ? "Salvo em:" : "Saved at:"} ${moment(Number(draft.id)).format(
                      "DD/MM/YYYY HH:mm"
                    )}`}
                  />
                </List.Item>
              )}
            />
          ) : (
            <p>{language === "pt" ? "Nenhum rascunho disponível." : "No drafts available."}</p>
          )}
        </Drawer>
      </div>
      )}
      </PermissionValidator>
    </ErpLayout>
  );
};

export default SalesForm;