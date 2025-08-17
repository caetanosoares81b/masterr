/** @format */

"use client";
import React, { useState, useEffect } from "react";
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
  DatePicker,
  InputNumber,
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
// Certifique-se de que as interfaces estão corretas
import moment from "moment";
import ErpLayout from "@/components/admin/erpl4tout";
import type { FormInstance, SelectProps } from "antd";

import { FormListFieldData } from "antd/es/form";
import type { ColumnsType } from "antd/es/table";
import { jwtDecode } from "jwt-decode"; // Importação corrigida para o padrão ES6
import { GlobalForm } from "@/components/formBg";
import {
  Article,
  Client,
  Item,
  PaymentCondition,
  Summary,
} from "../vendas/types";
import { printFormData } from "./components copy/print";
import { decode } from "jsonwebtoken";
import { Empresa } from "@/components/types/companyType";
import dayjs from "dayjs";
import { DecimalMzn } from "../vendas/components/mzn";
import { useLanguage } from "@/app/context/LanguageContext";
import { SerieEmVigor } from "@/app/pos/page";
import BuscarSerieEmVigor from "@/app/hooks/serieEmVigor";
import { useLogin } from "@/app/context/AuthContext";
import { theme } from 'antd';
import PermissionValidator from "@/components/validator";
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

type DecodedToken = {
  isAdmin: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    compras?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
};
interface FormValues {
  loadLocationId: string;
  unloadLocationId: string;
  unloadLocation: string;
  supplierCode: string;
  supplierName: string;
  supplierComplement: string; // Corrigido para usar 'morada' ao invés de 'distrito'
  supplierNuit: string;
  seriesDescricao: any;
  loadLocation: string;
  id: any;
  client_code: any;
  document_number: any;
  series_name: any;
  document_type: any;
  documentType: string;
  documentNumber: string;
  series: string; // Armazena o ID da série
  clientCode: string;
  clientName: string;
  address: string;
  nuit: string;
  nome: string;
  morada: string;
  items: Item[];
  paymentCondition: string;
  loadingLocation: string;
  unloadingLocation: string;
  emissionDate: dayjs.Dayjs; // Altere para dayjs.Dayjs
  nome_do_fornecedor: string;
  nuit_do_fornecedor: string;
  codigo_do_fornecedor: string;
  morada_do_fornecedor: string;
  
  [key: string]: any; // Permite indexação dinâmica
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
  unitPrice: number; // Preço unitário
  medida: string; // Medida
  discount: number; // Desconto
  iva: number; // IVA
  warehouse?: string; // Armazém (opcional)
}

// Interface para os dados do formulário de compras
export interface SaleForm {
  documentType: string; // Tipo de documento (ex.: Fatura, Proforma)
  documentNumber: string; // Número do documento
  series: string; // Série
  clientCode: string; // Código do cliente
  nome: string; // Nome do cliente
  privincia: string; // Endereço do cliente
  nuit: string; // NUIT do cliente
  paymentCondition: string; // Condição de pagamento (ex.: Parcial, Completo)
  loadingLocation: string; // Local de carregamento
  unloadingLocation: string; // Local de descarregamento
  items: TableItem[]; // Lista de itens (relaciona com a interface TableItem)
}
interface SaleItem {
  artigoCode: number;
  compraId: number;
  description: string;
  id: number;
  lot: string;
  purchaseValue: string;
  quantity: string;
  unit: string;
  warehouseId: number;

  batch:string
code:string
descricao:string
discount:number
itemPurchaseValue:number
iva:number
unitPrice:number
}

interface ItemId {
  id: string;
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
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [armazens, setArmazens] = useState<Armazem[]>([]);
  const [proximoCodigo, setProximoCodigo] = useState<any>();

  const [dataSource, setDataSource] = useState<any[]>([]);
  const [paymentConditions, setPaymentConditions] = useState<
    PaymentCondition[]
  >([]);
  const [filteredData, setFilteredData] = useState(documents);
  const [selectedCompras, setSelectedCompras] = useState<any>(undefined);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [warehouseOptions, setWarehouseOptions] = useState<Armazem[]>([]); // Estado para armazéns
  const [seriesOptions, setSeriesOptions] = useState<Series[]>([]); // Estado para séries
  const [comprasEdit, setEditcompras] = useState<FormValues>();
  const [user, setUser] = useState<string | null>(null);
  const [dataToPrint, setDataToPrint] = useState<FormValues | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("");
  const [itemToPrint, setItemToPrint] = useState<SaleItem[] | null>(null);
  const[logo, setLogo] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [NextNumber, setNextNumber] = useState<number>();
  const [printActive, setPrintActive] = useState<boolean>(false)
  const [seriesIds, setSeriesIds] = useState<any>()
  const [locarCarga,setLocalCarga] = useState<any>()
  const [locarDescarga,setLocaldescarga] = useState<any>()
  const [total, setTotal] = useState<string | null>();
  const [documentTypeSelected,setDocumentTypeselected] = useState<any>()
  const [value, setValue] = useState(0); // Estado para o valor atual
 const [FormValue, setFormValues] = useState<FormValues>();
  const [responseData, setResponseData] = useState(false); // Dados retornados
  const { language } = useLanguage();
const [articleId, setArticleId] = useState<number | null>(null);
  const [serie, setSerie] = useState<SerieEmVigor | null>(null);

  const handleSerieCarregada = (serieCarregada: SerieEmVigor | null) => {
  
    setSerie(serieCarregada);
  };
  
  const handleDocumentTypeChange = async (value: string) => {
    setResponseData(false); // Reseta o estado de resposta
    fetchNextNumber(companyId,value)
    setDocumentTypeselected(value)
    console.log(value)
  };
  const resetAllFieldsExceptOne = (form: FormInstance, exceptionField: string) => {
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
    message.warning("Selecione um tipo de documento");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(`${URL_BASE}/compraspordoc/${newValue}/${document_type}/${id}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${localStorage.getItem('user')}` },
    });

    if (!response.ok) {
      message.error(`Erro ao buscar dados: ${response.statusText}`);
      resetAllFieldsExceptOne(form, "documentType");
      setResponseData(false);
      return;
    }

    const data = await response.json();
    console.log("Dados recebidos:", data);

    if (data && data.purchasesWithItems && data.purchasesWithItems.length > 0) {
      const sale = data.purchasesWithItems[0];
      
      // Formatar itens para o formato esperado pelo printFormData
      const formattedItems = sale.items.map((item: any) => ({
        code: item.code || '',
        descricao: item.descricao || '',
        quantity: Number(item.quantity) || 1,
        unit_price: Number(item.unit_price || item.unitPrice) || 0,
        iva: Number(item.iva) || 0,
        discount: Number(item.discount) || 0,
        medida: item.medida || '',
        batch: item.batch || '',
        warehouse: item.warehouse || ''
      }));

      // Atualizar o formulário
      const formData = {
        ...sale,
        emissionDate: dayjs(sale.emission_date),
        items: formattedItems
      };

      form.setFieldsValue(formData);

      // Calcular o resumo
      const summaryData = formattedItems.reduce(
        (acc: { merchandise: number; iva: number; discount: number; }, item: { quantity: any; unit_price: any; iva: any; discount: any; }) => {
          const quantity = Number(item.quantity) || 0;
          const unitPrice = Number(item.unit_price) || 0;
          const itemTotal = quantity * unitPrice;
          const itemIva = (Number(item.iva) || 0) / 100;
          const itemDiscount = (Number(item.discount) || 0) / 100;

          return {
            merchandise: acc.merchandise + itemTotal,
            iva: acc.iva + (itemTotal * itemIva),
            discount: acc.discount + (itemTotal * itemDiscount)
          };
        },
        { merchandise: 0, iva: 0, discount: 0 }
      );

      // Atualizar o summary state
      setSummary({
        merchandise: summaryData.merchandise,
        iva: summaryData.iva,
        discount: summaryData.discount,
        total: summaryData.merchandise + summaryData.iva - summaryData.discount
      });

      // Guardar dados para impressão
      setItemToPrint(formattedItems);
      setDataToPrint(sale);
      setItemId(sale.compra_id);
      setResponseData(true);

      console.log("Dados formatados para impressão:", {
        items: formattedItems,
        summary: summaryData,
        sale
      });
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

// Função calculateSummary atualizada para manter consistência
const calculateSummary = (items: any[] = []) => {
  try {
    if (!Array.isArray(items)) {
      return;
    }

    const summaryData = items.reduce(
      (acc, item) => {
        if (!item) return acc;

        const quantity = Number(item?.quantity) || 0;
        const unitPrice = Number(item?.unitPrice) || 0;
        const itemIvaRate = (item?.iva ? Number(item.iva) : 0) / 100;
        const itemDiscount = (item?.discount ? Number(item.discount) : 0) / 100;
        const itemVatType = itemVatTypes[item.code] || 'jusante';

        let baseValue: number;
        let ivaValue: number;
        let totalWithVAT: number;

        const subtotal = quantity * unitPrice;

        if (itemVatType === 'jusante') {
          // IVA é adicionado ao preço
          baseValue = subtotal;
          ivaValue = baseValue * itemIvaRate;
          totalWithVAT = baseValue + ivaValue;
        } else {
          // IVA está incluído no preço
          totalWithVAT = subtotal;
          baseValue = totalWithVAT / (1 + itemIvaRate);
          ivaValue = totalWithVAT - baseValue;
        }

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
  }
};
 const handleValueChange = (newValue: number | null) => {
 
  console.log(documentTypeSelected);
  if (newValue === null) return; // Garante que não opere em valores inválidos
  setValue(newValue); // Atualiza o estado local
  fetchData(newValue,documentTypeSelected,companyId); // Faz o fetch
  setNextNumber(newValue);
 // setFormValues(form.getFieldsValue());

};

  const [summary, setSummary] = useState<Summary>({
    merchandise: 0,
    iva: 0,
    discount: 0,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isViewDraftVisible, setIsViewDraftVisible] = useState<boolean>(false);
  const [permissionCreate, setPermissionCreate] = useState(false);
    const [permissionEdit, setPermissionEdit] = useState(false);
    const [permissionView, setPermissionView] = useState(false);
  const [draftData, setDraftData] = useState<Array<{
    id: string;
    name: string;
    data: FormValues;
  }> | null>(null);
  const [activeIva, setActiveIva] = useState<number | null>(null);
const [itemVatTypes, setItemVatTypes] = useState<{[key: string]: 'incluido' | 'jusante'}>({});

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  const fetchSeries = async (id:any) => {
    try {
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

 
// Add with other useEffects
useEffect(() => {
  if (companyId) {
    fetchActiveIva();
  }
}, [companyId]);
 
  const fetchNextNumber = async (id: any,documentTypeSelected:any) => {
    try {
      console.log("Buscando séries para userId:", userId);

      const res = await fetch(`${URL_BASE}/autocodeCOmpras/${id}/${documentTypeSelected}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`,
        },
      });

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
      const token = localStorage.getItem("user");
       const companyData = localStorage.getItem("companyData");
       const storedLogo = localStorage.getItem('logoImage');
       if (storedLogo) {
        setLogo(storedLogo);
        console.log(storedLogo);
       }
          if (token ) {
            try {
              const decodedUser: DecodedToken = decode(token) as DecodedToken;
           
              if (decodedUser.permissions && decodedUser.permissions.compras) {
                const { create, edit, view } = decodedUser.permissions.compras;
                setPermissionCreate(!!create);
                setPermissionEdit(!!edit);
                setPermissionView(!!view);
              }
           
              if (decodedUser.isAdmin===false) {
    
                setUser(decodedUser.nome);  
                setUserId(decodedUser.id);
                setCompanyId(decodedUser.empresa.id);
                setPrintData(decodedUser.empresa);
                fetchSeries(decodedUser.empresa.id);
                return;
              
              }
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
                setLogo(companyDataJson.logotipoUrl);
            fetchSeries(companyDataJson.id);
                return;
              }
              
            } catch (error) {
              console.error("Erro ao decodificar o token:", error);
            }
          }
      
      
        }, []);
  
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

        const fetchcompras = await fetch(`${URL_BASE}/compras/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        });
        console.log(
          "Requisição para séries:",
          `${URL_BASE}/series/${companyId}`
        );
        if (!fetchcompras.ok) {
          throw new Error("Erro ao buscar séries");
        }
        const compras = await fetchcompras.json();
        const comprasSorted = compras.data.sort(
          (a: any, b: any) => b.id - a.id
        ); // Ordenação decrescente por 'id'

        // Atualizando os estados com os dados ordenados
        setDocuments(comprasSorted);
        setFilteredData(comprasSorted);
        console.log(compras);
      } catch (error: unknown) {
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

  const fetchFornecedores = async () => {
    try {
      console.log("Buscando fornecedores para userId:", userId);
      const res = await fetch(`${URL_BASE}/fornecedores/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Fornecedor[] = await res.json();
        setFornecedores(data);
        console.log("Fornecedores carregados:", data);
      } else {
        throw new Error("Erro ao buscar fornecedores");
      }
    } catch (error) {
      console.error("Erro em fetchFornecedores:", error);
    }
  };

  const loadDocuments = async () => {
    if (!companyId) return;

    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/compras/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao carregar os documentos");

      const data = await response.json();

      // Ordenação decrescente por 'id' no array recebido
      const sortedData = data.sort((a: any, b: any) => b.id - a.id);

      // Atualizando os estados com os dados ordenados
      setDocuments((Array.isArray(sortedData) ? sortedData :[]));
      setFilteredData((Array.isArray(sortedData) ? sortedData :[])); // Inicializa o estado filtrado com os dados ordenados

      console.log("Documentos carregados:");
      console.log(sortedData);
    } catch (error: unknown) {
      console.error("Erro ao carregar os documentos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArmazens();
    fetchFornecedores();

    loadDocuments();
  }, [companyId]);
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    setFilteredData(
      documents.filter(
        ({ supplierName, documentNumber, documentType }: any) =>
          supplierName.toLowerCase().includes(lowerCaseValue) ||
          documentNumber.toLowerCase().includes(lowerCaseValue) ||
          documentType.toLowerCase().includes(lowerCaseValue)
      )
    );
  };
  const handleClientSearch = (value: string) => {
    const client = clients.find((c) => c.codigo === value);
    console.log(client);
    if (client) {
      form.setFieldsValue({
        clientName: client.nome,
        address: `${client.provincia}, ${client.distrito}, ${client.bairro}, ${client.numero}`,
        nuit: client.nuit || "", // Define vazio se null
      });
      console.log("Cliente selecionado:", client);
    } else {
      form.resetFields(["clientName", "address", "nuit"]);
      console.log("Cliente não encontrado. Campos resetados.");
      message.warning(
        "Cliente não encontrado. Por favor, selecione um cliente válido.",
        3
      );
    }
  };

 const values = form.getFieldsValue();
const rawDate = values.emissionDate;
const emissionDate = rawDate ? dayjs(rawDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');

  // useEffect para carregar o rascunho ao montar o componente
  useEffect(() => {
    const drafts = getAllDrafts();
    if (drafts.length > 0) {
      Modal.confirm({
        title: "Rascunhos Encontrados",
        content: "Deseja visualizar os rascunhos salvos?",
        onOk: () => {
          setDraftData(drafts);
          setIsViewDraftVisible(true);
          message.success("Rascunhos carregados com sucesso!", 3);
        },
        onCancel: () => {},
      });
    }
  }, []);
  // Manipulação do envio do formulário
  const onFinish = async (values: FormValues) => {
    setLoading(true);
    console.log(values);
  
    // Exibir resumo antes de imprimir
    Modal.confirm({
      title: "Confirmação de documento",
      content: (
        <div>
          <p>Merchandise/Serviço: {summary.merchandise.toFixed(2)} MZN</p>
          <p>IVA: {(activeIva !== null ? activeIva : summary.iva).toFixed(2)} MZN</p>
          <p>Desconto: {summary.discount.toFixed(2)} MZN</p>
          <p>Total: {summary.total.toFixed(2)} MZN</p>
        </div>
      ),
      onOk: async () => {
        setLoading(true);
        try {
          // Enhanced data formatting
          const saleData = {
            selectedCurrency: selectedCurrency || 'MT',
            empresa_id: companyId,
            userId: userId,
            documentNumber: NextNumber?.toString(),
            documentType: values.documentType,
            series: serie?.ano || null,
            supplierCode: values.supplierCode,
            supplierName: values.supplierName,
            address: values.supplierComplement || "",
            nuit: values.supplierNuit,
            loadLocationId: locarCarga || null,
            unloadLocationId: locarDescarga || null,
            total: summary.total || 0,
            article_id: articleId || null,
            items: values.items.map(item => ({
              artigoCode: item.code,
              description: item.descricao,
              warehouseId: item.warehouse ? parseInt(item.warehouse) : null, // Fix here
              lot: item.batch || "",
              quantity: Number(item.quantity) || 0,
              unit: Number(item.unitPrice) || 0,
              medida: item.medida || "",
              discount: Number(item.discount) || 0,
              iva: Number(item.iva) || 0,
              purchaseValue: Number(item.unitPrice) * Number(item.quantity) || 0
            })),
            emissionDate: dayjs(values.emissionDate).format("YYYY-MM-DD"),
            // Additional fields
            status: "active",
            paymentStatus: "pending",
            currency: selectedCurrency || 'MT',
            subtotal: summary.merchandise || 0,
            totalTax: summary.iva || 0,
            totalDiscount: summary.discount || 0
          };
  
          console.log("Dados para envio:", saleData);
  
          const response = await fetch(`${URL_BASE}/compras`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(saleData),
          });
  
          if (response.status === 201) {
            message.success("Documento gravado com sucesso!", 3);
            form.resetFields();
            setSummary({
              merchandise: 0,
              iva: 0,
              discount: 0,
              total: 0,
            });
  
            // Print the document after saving
            printFormData(
              values.items,
              values,
              user,
              printData,
              logo,
              NextNumber,
              serie?.ano,
              summary.iva,
              summary.discount,
              summary.total,
              emissionDate
            );
  
            // Update the next document number
            fetchNextNumber(companyId, documentTypeSelected);
            return;
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "Erro ao salvar o documento.");
          }
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Erro ao salvar o documento:", error.message);
            message.error(`Erro ao salvar o documento: ${error.message}`, 3);
          } else {
            console.error("Erro desconhecido ao salvar o documento:", error);
            message.error("Ocorreu um erro desconhecido.", 3);
          }
        } finally {
          setLoading(false);
        }
      },
    });
  };
  
 const handleSubmitFailed = (errorInfo: any) => {
    // Exibe uma mensagem de erro global
    message.error("Por favor, preencha todos os campos obrigatórios!");
    console.log("Erro de validação:", errorInfo);
  };
const printORsave = async () => {
  console.log(responseData);

  if (responseData === true) {
    printFormData(
      itemToPrint, 
      dataToPrint, 
      user, 
      printData, 
      logo, 
      NextNumber,
      serie?.ano,
      activeIva !== null ? activeIva : summary.iva, // Use activeIva if available
      summary.discount,
      summary.total,
      emissionDate
    );
    return;
  } else {
    try {
      setPrintActive(true);
      const values = form.getFieldsValue();
      await onFinish(values);
      printFormData(
        itemToPrint, 
        dataToPrint, 
        user, 
        printData, 
        logo, 
        NextNumber,
        serie?.ano,
        activeIva !== null ? activeIva : summary.iva, // Use activeIva if available
        summary.discount,
        summary.total,
        emissionDate
      );
    } catch (error) {
      setLoading(false);
      return;
    }
    setLoading(false);
    return;
  }
};


  
  const onDelete = async (saleId: any) => {
    Modal.confirm({
      title: "Confirmação de Exclusão",
      content: (
        <div>
          <p>Tem certeza de que deseja excluir a documento com ID: {saleId}?</p>
          <p>Essa ação não pode ser desfeita.</p>
        </div>
      ),
      onOk: async () => {
        setLoading(true);
        try {
          console.log("Iniciando exclusão para saleId:", saleId);

          // Enviar requisição DELETE para o backend
          const response = await fetch(`${URL_BASE}/compras/${saleId}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
          });

          console.log("Resposta do backend:", response);

          if (response.ok) {
            message.success("documento excluída com sucesso!", 3);
            form.resetFields()
            return
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "Erro ao excluir a documento.");
          }
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Erro ao excluir a documento:", error.message);
            message.error("Ocorreu um erro ao excluir a documento.", 3);
            return
          } else {
            console.error("Erro desconhecido ao excluir a documento:", error);
            message.error("Ocorreu um erro desconhecido.", 3);
            return
          }
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const onClickConfirm = async () => {
  const values = form.getFieldsValue();
  console.log(values);

  // Verificação de campos obrigatórios
  const requiredFields = ["documentType", "seriesDescricao", "supplierNuit"];
  const missingFields = requiredFields.filter((field) => !values[field]);
  console.log(missingFields);
  if (missingFields.length > 0) {
    message.error("Preencha todos os campos necessários antes de confirmar.");
    return;
  }

  // Verifica se há pelo menos um item e se ele possui o id do artigo
  const documentArticleId =
    Array.isArray(values.items) && values.items.length > 0
      ? values.items[0].article_id
      : null;
  if (!documentArticleId) {
    message.error("ID do artigo não encontrado no documento.");
    return;
  }

  Modal.confirm({
    title: "Confirmação de Atualização da documento",
    content: (
      <div>
        <p>Merchandise/Serviço: {(summary.merchandise || 0).toFixed(2)} MZN</p>
        <p>IVA: {(summary.iva || 0).toFixed(2)} MZN</p>
        <p>Desconto: {(summary.discount || 0).toFixed(2)} MZN</p>
        <p>Total: {(summary.total || 0).toFixed(2)} MZN</p>
      </div>
    ),
    onOk: async () => {
      setLoading(true);
      try {
        const Data = {
          selectedCurrency,
          empresa_id: companyId,
          documentNumber: values.documentNumber,
          documentType: values.documentType,
          series: serie?.ano,
          supplierCode: values.supplierCode || "",
          supplierName: values.supplierName || "",
          address: values.address || "",
          nuit: values.supplierNuit,
          loadLocationId: values.loadLocation || "",
          unloadLocationId: values.unloadLocation || "",
          total: summary.total,
          userId,
          // Envia o id do artigo no nível do documento
          article_id: documentArticleId,
          items: Array.isArray(values.items)
            ? values.items.map((item) => ({
                // Envia os demais campos, removendo o id do artigo do item
                code: item.code,
                descricao: item.descricao,
                warehouseId: item.itemWarehouseId,
                batch: item.batch,
                quantity: Number(item.quantity) || 0,
                unitPrice: Number(item.unitPrice) || 0,
                medida: item.medida,
                discount: Number(item.discount) || 0,
                iva: Number(item.iva) || 0,
                purchaseValue: item.itemPurchaseValue || 0,
              }))
            : [],
          paymentCondition: values.paymentCondition,
          loadingLocation: values.loadLocationId,
          unloadingLocation: values.unloadLocationId,
          emissionDate: dayjs(values.emissionDate).format("YYYY-MM-DD"),
          status: "active",
          paymentStatus: "pending",
          currency: selectedCurrency || "MT",
          subtotal: summary.merchandise || 0,
          totalTax: summary.iva || 0,
          totalDiscount: summary.discount || 0,
        };

        console.log("Dados para envio:", Data);

        const response = await fetch(`${URL_BASE}/compras/${itemId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
          body: JSON.stringify(Data),
        });

        console.log(response);
        if (response.ok) {
          const result = await response.json();
          console.log("Resposta do servidor:", result);
          if (result.success) {
            message.success("Documento atualizado com sucesso!", 3);
            console.log("Resultado de sucesso:", result);
            form.resetFields();
            setSummary({
              merchandise: 0,
              iva: 0,
              discount: 0,
              total: 0,
            });
            return;
          } else {
            message.error(result.message || "Erro ao atualizar o documento.", 3);
          }
        } else {
          const errorData = await response.json();
          console.error("Erro na resposta:", errorData);
          message.error(errorData.message || "Erro ao atualizar o documento.", 3);
        }
      } catch (error: unknown) {
        console.error(
          "Erro ao atualizar o documento:",
          error instanceof Error ? error.message : error
        );
        message.error(
          error instanceof Error ? error.message : "Erro desconhecido.",
          3
        );
      } finally {
        setLoading(false);
      }
    },
  });
};
  
  const handleCurrencyChange = (value: string) => {
    setSelectedCurrency(value);
    console.log("Moeda selecionada:", value);
  };

  const editcompras = async (record: any, options: any, timeout: number) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    console.log(record);
    setDataToPrint(record);

    try {
      console.log("Iniciando busca de dados para documento:", record.id);

      // Requisição para obter os itens da fatura
      const response = await fetch(`${URL_BASE}/comprasItem/${record.id}`, {
        ...options, // Inclui opções personalizadas
        signal: controller.signal, // Adiciona o sinal do AbortController
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          ...options?.headers, // Mescla os cabeçalhos adicionais, se houver
        },
      });

      clearTimeout(id); // Cancela o timeout se a requisição for concluída
      

      console.log(
        "Requisição para itens:",
        `${URL_BASE}/ItensFatura/${record.id}`
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar itens da fatura");
      }

      const itemsData: SaleItem[] = await response.json();
      console.log("Itens obtidos:", itemsData);
      setItemToPrint(itemsData);

      // Mapeando os dados para o formato esperado
      const items = itemsData.map((article: SaleItem) => ({
        key: article.id,
        code: article.artigoCode,
        descricao: article.description,
        unitPrice: parseFloat(article.unit) || 0, // Converte para número
        batch: article.lot || "",
        quantity: parseFloat(article.quantity) || 0, // Converte para número
      }));

      // Atualizando o estado e o formulário
      const formattedRecord = {
        ...record,
        emissionDate: record.emissionDate ? dayjs(record.emissionDate) : undefined,
        createdAt: record.createdAt ? dayjs(record.createdAt) : undefined,
        items, // Inclui os itens formatados
      };

      form.setFieldsValue(formattedRecord);
      const data = form.getFieldsValue();
      console.log(data);
      setEditcompras(data);

      console.log("Formulário preenchido com sucesso:", formattedRecord);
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
    fetchNextNumber(companyId,documentTypeSelected);
    form.resetFields();
   
  };
   const handleDateChange = (value: moment.Moment | null) => {
      if (value) {
        const formattedDate = value.format("YYYY-MM-DD HH:mm:ss");
        console.log("Formatted Date:", formattedDate);
        // Passe o `formattedDate` ao backend.
      }
    };
  
    const viewDraft = () => {
      const drafts = getAllDrafts();
      if (drafts.length > 0) {
        setDraftData(drafts);
        setIsViewDraftVisible(true);
      } else {
        message.info(language === "pt" ? "Nenhum rascunho disponível." : "No drafts available.");
      }
    };
  
    const saveDraftFunc = () => {
      const currentFormValues = form.getFieldsValue();
      const draftId = Date.now().toString();
      saveDraft(draftId, currentFormValues);
      message.success(language === "pt" ? "Rascunho salvo com sucesso!" : "Draft saved successfully!");
    };
  
    const getAllDrafts = () => {
      const draftsJson = localStorage.getItem('comprasDrafts');
      return draftsJson ? JSON.parse(draftsJson) : [];
    };
  
    const saveDraft = (id: string, data: FormValues) => {
      const drafts = getAllDrafts();
      const newDraft = {
        id,
        name: `Draft ${drafts.length + 1}`,
        data
      };
      drafts.push(newDraft);
      localStorage.setItem('comprasDrafts', JSON.stringify(drafts));
    };
  
    const deleteDraft = (id: string) => {
      const drafts = getAllDrafts();
      const updatedDrafts = drafts.filter((draft: any) => draft.id !== id);
      localStorage.setItem('comprasDrafts', JSON.stringify(updatedDrafts));
      setDraftData(updatedDrafts);
      message.success(language === "pt" ? "Rascunho excluído com sucesso!" : "Draft deleted successfully!");
    };
  // Menu para "Outras Funções"
  const menu = (
    <Menu>
      <Menu.Item key="1">Desbloquear</Menu.Item>
      <Menu.Item key="2">Converter</Menu.Item>
      <Menu.Item key="3">Estornar</Menu.Item>
    </Menu>
  );
// Add after other fetch functions
const fetchActiveIva = async () => {
  try {
    const response = await fetch(`${URL_BASE}/ivas/active/${companyId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('user')}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.taxa) {
        setActiveIva(Number(data.taxa));
        
        // Atualizar itens existentes com o IVA ativo
        const currentItems = form.getFieldValue('items') || [];
        const updatedItems = currentItems.map((item: any) => ({
          ...item,
          iva: Number(data.taxa)
        }));
        
        form.setFieldsValue({ items: updatedItems });
        calculateSummary(updatedItems);
      }
    }
  } catch (error) {
    console.error('Error fetching active IVA:', error);
  }
};

const handleArticleSelect = (value: string, index: number) => {
  const article = articles.find((a) => a.codigo === value);
  if (article) {
    // Extrai o id do artigo e exibe no console
    alert(`ID do Artigo Selecionado: ${article.id}`);
    setArticleId(article.id);
   
    
    // Obter os itens atuais do formulário
    const items = form.getFieldValue("items") || [];

    // Atualizar o item específico, incluindo o article_id
    items[index] = {
      code: article.codigo,
      descricao: article.descricao,
      unitPrice: article.preco_compra ? Number(article.preco_compra) : 0,
      quantity: 1,
      iva: article.iva ? Number(article.iva) : 0,
      iva_type: article.iva_type || "jusante",
      discount: 0,
      medida: article.medida,
      article_id: articleId, // Guarda o id do artigo selecionado
    };

    // Opcional: atualizar o estado para armazenar o tipo de IVA associado ao artigo
    setItemVatTypes(prev => ({
      ...prev,
      [article.codigo]: article.iva_type,
    }));

    // Atualiza o formulário e recalcula o resumo
    form.setFieldsValue({ items });
    calculateSummary(items);
  }
};

  const data = [
    {
      key: "1",
      description: language === "pt" ? "Produtos/Serviço" : "Products/Service",
      value: `${DecimalMzn(summary.merchandise)} MZN`,
    },
    {
      key: "2",
      description: "IVA",
      value: `${DecimalMzn(summary.iva)} MZN`,
    },
    {
      key: "3",
      description: language === "pt" ? "Desconto" : "Discount",
      value: `${DecimalMzn(summary.discount)} MZN`,
    },
    {
      key: "4",
      description: <strong>{language === "pt" ? "Total" : "Total"}</strong>,
      value: <strong>{DecimalMzn(summary.total)} MZN</strong>,
    },
  ];
  const columns = [
    {
      title: language === "pt" ? "Descrição" : "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: language === "pt" ? "Valor" : "Value",
      dataIndex: "value",
      key: "value",
    },
  ];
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
      title: language === "pt" ? "P. Unit. (MZN)" : "Unit. Price (MZN)",
      dataIndex: "unitPrice",
      key: "unitPrice",
    },
    {
      title: "Med.",
      dataIndex: "medida",
      key: "medida",
    },
     {
       title: language === "pt" ? "Desc. (%)" : "Disc. (%)",
      dataIndex: "discount",
      key: "discount",
    },
  ];
  const handleRowClick = (record: any) => {
    editcompras(record, { method: "GET" }, 5000); // Função para editar compras
    setShowUpdateButton(true); // Exibe botão de atualização
    setSelectedCompras(record); // Salva o registro selecionado
  };

  
// Lógica de habilitar/desabilitar de acordo com as permissões.
let disableNew = true;
let disableSave = true;
let disableUpdate = true;
let disableCancel = true;
let disablePrint = true;

// Se o usuário tiver somente create:
if (permissionCreate && !permissionEdit && !permissionView) {
  disableNew = false;
  disableSave = false;
  disablePrint = false; // Inclui impressão
}

// Se tiver somente edit:
if (!permissionCreate && permissionEdit && !permissionView) {
  disableUpdate = false;
  disablePrint = false;
}

// Se tiver somente view:
if (!permissionCreate && !permissionEdit && permissionView) {
  disablePrint = false;
}

// Se tiver create, edit e view todos true:
if (permissionCreate && permissionEdit && permissionView) {
  disableNew = false;
  disableSave = false;
  disableUpdate = false;
  disableCancel = false;
  disablePrint = false;
}

// Caso todos sejam false, tudo permanece desabilitado.

  return (
    <ErpLayout>
         <div className="min-h-screen md:flex flex-col md:p-5">
  
    <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
  {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
    <>
      <BuscarSerieEmVigor onSerieCarregada={handleSerieCarregada} />
      <div className="flex">
        <div className="md:w-[75%] w-full">
        {activeIva !== null && (
                        <div className="col-span-1 flex items-center">
                          <Tag color="blue">
                            {language === "pt" 
                              ? `IVA em vigor: ${activeIva}%` 
                              : `Active VAT: ${activeIva}%`}
                          </Tag>
                        </div>
                      )}
          <Spin spinning={loading} tip={language === "pt" ? "Carregando " : "Loading "}> 
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              onFinishFailed={handleSubmitFailed}
              initialValues={{
                documentNumber: `${documentNumber}`,
                emissionDate: dayjs(),
                items: [
                  {
                    code: "",
                    descricao: "",
                    warehouse: "",
                    batch: "",
                    quantity: 1,
                    unitPrice: 0,
                    medida: "",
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
              <div className="bg-gray-50 md:p-5 p-2 rounded-lg">
                <div className="flex justify-between mb-6">
                  <div className="fixed bottom-0 w-full md:grid md:grid-cols-5 p-3 gap-5 z-50 bg-slate-200 hidden"></div>
                  <div className="sm:grid grid-cols-5 md:flex flex-wrap gap-5">
                    <Button
                      type="default"
                      icon={<FileAddOutlined />}
                      onClick={Novo}
                      disabled={disableNew}
                    >
                      <div className="hidden lg:block">{language === "pt" ? "Novo" : "New"}</div>
                    </Button>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      htmlType="submit"
                      style={{
                        borderRadius: "6px",
                        backgroundColor: "#1890ff",
                        borderColor: "#1890ff",
                      }}
                      disabled={disableSave || responseData} // Define como desabilitado se responseData for falsy
                    >
                      <div className="hidden lg:block">{language === "pt" ? "Guardar" : "Save"}</div>
                    </Button>
                    <Button
                      type="primary"
                      icon={<PrinterOutlined />}
                      onClick={printORsave}
                      loading={loading}
                      disabled={disablePrint}
                    >
                      <div className="hidden lg:block">{language === "pt" ? "Imprimir" : "Print"}</div>
                    </Button>
                    <Button
                      type="primary"
                      onClick={onClickConfirm}
                      icon={<EditOutlined />}
                      disabled={disableUpdate}
                    >
                      <div className="hidden lg:block">{language === "pt" ? "Atualizar" : "Update"}</div>
                    </Button>
                    <Button
                      type="dashed"
                      onClick={() => onDelete(itemId)}
                      icon={<DeleteOutlined />}
                      disabled={disableCancel}
                    >
                      <div className="hidden lg:block">{language === "pt" ? "Anular" : "Cancel"}</div>
                    </Button>
                    <div className="hidden lg:flex gap-5">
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
                  <div className="hidden lg:block">
                    <Dropdown overlay={menu}>
                      <Button className="bg-darkBlue-500 hover:bg-darkBlue-600">
                        {language === "pt" ? "Outras Funções" : "Other Functions"} <DownOutlined />
                      </Button>
                    </Dropdown>
                  </div>
                </div>
                <Tabs defaultActiveKey="1" type="card" className="mb-6">
                  <TabPane tab={language === "pt" ? "Documento" : "Document"} key="1">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Form.Item
                        name="documentType"
                        label={language === "pt" ? "Tipo Doc." : "Doc Type"}
                        className="col-span-1"
                        rules={[
                          {
                            required: true,
                            message: language === "pt" ? "Por favor, selecione o tipo de documento." : "Please, select the document type.",
                          },
                        ]}
                        style={{ width: "100%" }}
                      >
                        <Select<string>
                          placeholder={language === "pt" ? "Selecione o tipo de documento" : "Select the document type"}
                          className="text-darkBlue-700"
                          dropdownClassName="bg-darkBlue-100"
                          onChange={handleDocumentTypeChange}
                        >
                          <Option value="Proforma">{language === "pt" ? "V/Proforma" : "V/Proforma"}</Option>
                          <Option value="Factura">{language === "pt" ? "V/Factura" : "V/Invoice"}</Option>
                          <Option value="VD">V/VD</Option>
                          <Option value="Factura-VD">{language === "pt" ? "V/Factura/Recibo" : "V/Invoice/Receipt"}</Option>
                          <Option value="Guia de Marcha">{language === "pt" ? "V/Guia de Marcha" : "V/Waybill"}</Option>
                          <Option value="Nota de Credito">
                            {language === "pt" ? "V/Nota de Credito" : "V/Credit Note"}
                          </Option>
                          <Option value="Nota de Debito">{language === "pt" ? "V/Nota de Debito" : "V/Debit Note"}</Option>
                          <Option value="Encomenda">{language === "pt" ? "V/Encomenda" : "V/Order"}</Option>
                        </Select>
                      </Form.Item>
                      {/* Add after document type selection */}
                      
                      <Form.Item label={language === "pt" ? "Nº Doc" : "Doc Nº"}>
                        <InputNumber
                          value={NextNumber}
                          onChange={handleValueChange}
                          min={0} // Evita números negativos
                          disabled={loading} // Desabilita enquanto carrega
                        
                      />
                        {loading && <Spin style={{ marginLeft: 10 }} />}
                      </Form.Item>
                      <Form.Item
                        name="seriesDescricao"
                        label={language === "pt" ? "Série" : "Series"}
                        className="col-span-1"
                        style={{ width: "100%" }}
                      >
                        <Input placeholder={ `${serie?.ano}` || ""} disabled={serie !== null} value={serie?.ano || ''} />
                      </Form.Item>
                      <Form.Item
                        label={language === "pt" ? "Data de Emissão" : "Emission Date"}
                        name="emissionDate" // Nome do campo correto
                        initialValue={dayjs()} // Define o valor inicial com a data atual
                        rules={[
                          {
                            required: true,
                            message: language === "pt" ? "Selecione a data de emissão!" : "Select the emission date!",
                          },
                        ]}
                      >
                        <DatePicker style={{ width: "100%" }} showTime format="YYYY-MM-DD" disabled />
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
            style={{ width: '200px' }}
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
            initialValue={1} // Definir quantidade padrão como 1
            rules={[
              {
                required: true,
                message: language === "pt" ? "Quantidade é obrigatória" : "Quantity is required",
              },
            ]}
          >
            <Input
              type="number"
              min="1"
              className="border-darkBlue-500"
              style={{ width: 70 }}
              onChange={() => {
                const currentValues = form.getFieldsValue();
                calculateSummary(currentValues.items || []);
              }}
            />
          </Form.Item>
        ),
      },
      {
        title: language === "pt" ? "P. Unit. (MZN)" : "Unit. Price (MZN)",
        dataIndex: "unitPrice",
        key: "unitPrice",
        render: (_: any, record: any) => (
          <Form.Item
            name={[record.name, "unitPrice"]}
            fieldKey={[record.fieldKey, "unitPrice"]}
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
              onChange={() => {
                const currentValues = form.getFieldsValue();
                calculateSummary(currentValues.items || []);
              }}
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
            rules={[
              {
                required: true,
                message: language === "pt" ? "Desconto é obrigatório" : "Discount is required",
              },
            ]}
          >
            <Input
              type="number"
              min="0"
              max="100"
              className="border-darkBlue-500"
              onChange={() => {
                const currentValues = form.getFieldsValue();
                calculateSummary(currentValues.items || []);
              }}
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
                    loadingLocation: comprasEdit?.loadLocationId,
                    nome_do_fornecedor: comprasEdit?.loadLocation,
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
            onClick={() => {
              remove(record.name);
              calculateSummary(form.getFieldValue('items') || []);
            }}
            className="text-red-500"
          >
            {language === "pt" ? "Remover" : "Remove"}
          </Button>
        ),
      }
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
                  <TabPane tab={language === "pt" ? "Dados do Fornecedor" : "Supplier Data"}>
                    <div className="grid md:grid-cols-4 grid-cols-1 gap-3">
                      <Form.Item
                        label={language === "pt" ? "Código/Fornecedor" : "Code/Supplier"}
                        name="supplierCode"
                        rules={[
                          {
                            required: true,
                            message: language === "pt" ? "Insira o código do fornecedor!" : "Enter the supplier code!",
                          },
                        ]}
                      >
                        <Select
                          showSearch
                          placeholder={language === "pt" ? "Selecione o fornecedor" : "Select the supplier"}
                          optionFilterProp="children"
                          onChange={(value) => {
                            const fornecedor = fornecedores.find(
                              (f) => f.codigo === value
                            );
                            if (fornecedor) {
                              form.setFieldsValue({
                                supplierCode: fornecedor.codigo,
                                supplierName: fornecedor.nome,
                                supplierComplement: fornecedor.provincia, // Aqui pode ser ajustado para outro campo conforme necessário
                                supplierNuit: fornecedor.nuit,
                              });
                              console.log(
                                "Fornecedor selecionado:",
                                fornecedor
                              );
                            }
                          }}
                          filterOption={(input, option) =>
                            (option?.children as unknown as string)
                              .toLowerCase()
                              .includes(input.toLowerCase())
                          }
                        >
                          {fornecedores.map((fornecedor) => (
                            <Option
                              key={fornecedor.codigo}
                              value={fornecedor.codigo}
                            >
                              {fornecedor.codigo} - {fornecedor.nome}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Form.Item label={language === "pt" ? "Nome" : "Name"} name="supplierName">
                        <Input disabled />
                      </Form.Item>
                      <Form.Item label={language === "pt" ? "Morada" : "Address"} name="supplierComplement">
                        <Input disabled />
                      </Form.Item>
                      <Form.Item label="Nuit" name="supplierNuit">
                        <Input disabled />
                      </Form.Item>
                    </div>
                  </TabPane>
                  <TabPane tab={language === "pt" ? "Carga" : "Load"} key="3">
                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-4">
                      <Form.Item
  label={language === "pt" ? "Local de Carga" : "Load Location"}
  name="loadLocation"
 
>
  <Select
    placeholder={language === "pt" ? "Selecione o Local de Carga" : "Select the Load Location"}
    onChange={(value) => {
      const armazem = armazens.find(f => f.id === value); // Mudança aqui: usando id
      if (armazem) {
        form.setFieldsValue({
          loadLocation: armazem.id,
          loadingLocation: armazem.id,
          nome_do_fornecedor: armazem.descricao,
        });
        setLocalCarga(armazem.id); // Atualiza o estado
        console.log("loadLocation selecionado:", armazem);
      }
    }}
  >
    {armazens.map((armazem) => (
      <Option key={armazem.id} value={armazem.id}> {/* Mudança aqui: usando id como value */}
        {armazem.codigo} - {armazem.descricao}
      </Option>
    ))}
  </Select>
</Form.Item>
                      <Form.Item
                        label={language === "pt" ? "Local de Descarrega" : "Unload Location"}
                        name="unloadLocation"
                       
                      >
                        <Select
                          placeholder={language === "pt" ? "Selecione o Local de Descarrega" : "Select the Unload Location"}
                          onChange={(value) => {
                            const armazem = armazens.find(
                              (f) => f.codigo === value
                            );
                            if (armazem) {
                              form.setFieldsValue({
                                unloadingLocation: armazem.id,
                                nome_do_fornecedor: armazem.descricao,
                              });
                              console.log("armazem selecionado:", armazem);
                            } else {
                              form.setFieldsValue({
                                unloadingLocation:
                                  comprasEdit?.unloadLocationId,
                                nome_do_fornecedor: comprasEdit?.unloadLocation,
                              });
                            }
                          }}
                        >
                          {armazens.map((armazem) => (
                            <Option key={armazem.id} value={armazem.id}>
                              {armazem.codigo} - {armazem.descricao}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Form.Item
                        label={language === "pt" ? "Moeda" : "Currency"}
                        name="currency"
                        rules={[
                          { required: true,  message: language === "pt" ? "Selecione a moeda!" : "Select the currency!" },
                        ]}
                      >
                        <Select
                          defaultValue={language === "pt" ? "selecione uma moeda" : "select a currency"}
                          onChange={handleCurrencyChange}
                        >
                          <Option value="USD">USD</Option>
                          <Option value="MT">MT</Option>
                        </Select>
                      </Form.Item>
                      <Form.Item
                        label={language === "pt" ? "Nº do Doc. Externo" : "Ext. Doc. Nº"}
                        name="externalDocNumber"
                      >
                        <Input  placeholder={language === "pt" ? "Número Externo" : "External Number"}/>
                      </Form.Item>
                    </div>
                  </TabPane>
                </Tabs>
              </div>
            </Form>
          </Spin>
        </div>
        <div className="rounded-lg px-3 bg-[#1890ff] md:flex hidden">
          <Space>
            <div className="mt-4 w-[100%] p-2 bg-gray-100 rounded-lg">
              <h2 className="text-xl font-bold mb-4">{language === "pt" ? "Resumo" : "Summary"}</h2>{" "}
              {/* Título antes da tabela */}
              <Table
                columns={columns}
                dataSource={data}
                pagination={false} // Desativar paginação
                bordered
                size="large"
                scroll={{ x: "max-content" }}
                style={{ width: "100%" }}
                title={() => (
                  <h3 className="text-lg font-semibold">{language === "pt" ? "Resumo da Compra" : "Purchase Summary"}</h3>
                )} // Título da Tabela
              />
            </div>
          </Space>
        </div>
      </div>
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
    </>
  )}
</PermissionValidator>
</div>
    </ErpLayout>
  );
};

export default SalesForm;
