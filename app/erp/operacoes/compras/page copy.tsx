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
} from "antd";
import {
  DownOutlined,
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
import type { SelectProps } from "antd";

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

interface DecodedToken {
  nome: string;
  id: string;
}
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
  emissionDate: moment.Moment;
  nome_do_fornecedor: string;
  nuit_do_fornecedor: string;
  codigo_do_fornecedor: string;
  morada_do_fornecedor: string;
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
  const [proximoCodigo,setProximoCodigo] = useState<any>()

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
  const [dataToPrint, setDataToPrint] = useState<SaleItem | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("");
  const [itemToPrint, setItemToPrint] = useState<SaleItem[] | null>(null);

   const [printData, setPrintData] = useState<Empresa>();
  
  const [total, setTotal] = useState<string | null>();

  const [summary, setSummary] = useState<Summary>({
    merchandise: 0,
    iva: 0,
    discount: 0,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isViewDraftVisible, setIsViewDraftVisible] = useState<boolean>(false);
  const [draftData, setDraftData] = useState<Array<{
    id: string;
    name: string;
    data: FormValues;
  }> | null>(null);

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  const fetchSeries = async () => {
    try {
      console.log("Buscando séries para userId:", userId);
      const res = await fetch(`${URL_BASE}/series/${companyId}`, {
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

    useEffect(() => {
      const token = localStorage.getItem("user");
      if (token ) {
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

    useEffect(() => {
      const company = JSON.parse(localStorage.getItem("companyData") || "");
      try {
        if (company) {
          setCompanyId(company.id);
          setPrintData(company);
        }
      } catch (error) {
        console.log(error);
      }
    }, [companyId]);
  const fetchNextCodigo = async (id: any) => {
    try {
      console.log("Buscando séries para userId:", userId);
  
      const res = await fetch(`${URL_BASE}/autocodeCOmpras/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`,
        },
      });
  
      if (res.ok) {
        const data = await res.json();
  
        // Define o próximo código no formulário
        form.setFieldsValue({ documentNumber: data.nextCode });
  
        console.log(`Próximo código: ${data.nextCode}`);
      } else {
        // Tratamento do erro com mensagem personalizada
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao buscar o próximo código.");
      }
    } catch (error: any) {
      console.error("Erro em códigos:", error);
  
      // Mostra a mensagem de erro para o usuário
      message.error(error.message || "Erro desconhecido ao carregar os códigos.");
    }
  };
  
  
  useEffect(() => {
    const company = JSON.parse(localStorage.getItem("companyData") || "");
    try {
      if (company) {
        setCompanyId(company.id);
        fetchSeries();
        fetchNextCodigo(company.id)
      }
    } catch (error) {
      console.log(error);
    }
  }, [companyId]);
  useEffect(() => {
    const token = localStorage.getItem("user");
    console.log("Token encontrado:", token);
    if (token) {
      try {
        const decoded: TokenPayload = jwtDecode(token);
        setUserId(decoded.id);
        console.log("User ID:", decoded.id);
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
        message.error("Token inválido. Por favor, faça login novamente.", 3);
        window.location.href = "/login";
      }
    } else {
      console.warn("Token não encontrado no localStorage.");
      message.warning("Usuário não autenticado. Por favor, faça login.", 3);
      window.location.href = "/login";
    }
  }, []);
  useEffect(() => {
    if (!userId) {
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
          `${URL_BASE}/artigosbyuser/${companyId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
          }
        );
        console.log(
          "Requisição para artigos:",
          `${URL_BASE}/artigosbyuser/${companyId}`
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
        const comprasSorted = compras.salesWithItems.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'
  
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
  }, [userId]);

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
    if (!userId) return;
  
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
      setDocuments(sortedData);
      setFilteredData(sortedData); // Inicializa o estado filtrado com os dados ordenados
  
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
   
  }, [userId]);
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
  const calculateSummary = (values: FormValues) => {
    const { items } = values;
    if (!items || items.length === 0) {
      setSummary({
        merchandise: 0,
        iva: 0,
        discount: 0,
        total: 0,
      });
      return;
    }

    const { merchandise, iva, discount } = items.reduce(
      (acc, item) => {
        const quantity = Number(item.quantity) || 0;
        const unitPrice = Number(item.unitPrice) || 0;
        const itemTotal = quantity * unitPrice;
        const itemIva = (item.iva ? Number(item.iva) : 0) / 100;
        const itemDiscount = (item.discount ? Number(item.discount) : 0) / 100;

        acc.merchandise += itemTotal;
        acc.iva += itemTotal * itemIva;
        acc.discount += itemTotal * itemDiscount;

        return acc;
      },
      { merchandise: 0, iva: 0, discount: 0 }
    );

    setSummary({
      merchandise,
      iva,
      discount,
      total: merchandise + iva - discount,
    });
    console.log("Resumo calculado:", {
      merchandise,
      iva,
      discount,
      total: merchandise + iva - discount,
    });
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
    console.log(values)
    // Exibir resumo antes de imprimir
    Modal.confirm({
      title: "Confirmação de Venda",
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
          // Preparar dados para envio, incluindo o userId
          const saleData = {
            selectedCurrency,
            empresa_id: companyId,
            userId, // ID do usuário
            documentNumber: values.documentNumber,
            documentType: values.documentType,
            series: values.seriesDescricao, // ID da série
            supplierCode: values.supplierCode || "",
            supplierName: values.supplierName || "",
            address: values.address || "",
            nuit: values.supplierNuit,
            loadLocationId: values.loadLocation || "", // Agora será armazem.id (number)
            unloadLocationId: values.unloadLocation
            || "",
            total: summary.total,
            items: values.items.map((item) => ({
              artigoCode: item.code,
              artigoId: values.id,
              description: item.descricao,
              warehouse: item.warehouse, // ID do armazém
              lot: item.batch,
              quantity: Number(item.quantity) || 0,
              unit: Number(item.unitPrice) || 0, // Já é número
              medida: item.medida,
              discount: Number(item.discount) || 0,
              iva: Number(item.iva) || 0,
              // Adicione outros campos conforme necessário
            })),
            loadingLocation: values.loadingLocation,
            unloadingLocation: values.unloadingLocation,
            emissionDate: moment().toISOString(),
          };

          console.log("Dados para envio:", saleData);

          // Enviar dados para o backend
          const response = await fetch(`${URL_BASE}/compras`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(saleData),
          });

          console.log("Resposta do backend:", response);

          if (response.status === 201) {
            message.success("Documento gravado com sucesso!", 3);
            // Incrementar o número do documento
            // Resetar o formulário
            form.resetFields();
            setSummary({
              merchandise: 0,
              iva: 0,
              discount: 0,
              total: 0,
            });
            console.log("Formulário resetado e resumo resetado.");
            // Opcional: Imprimir após salvar
 // Adicionar o novo documento à lista de documentos na tabela
 const newDocument = {
  documentNumber: values.documentNumber,
  documenttype: values.documentType,
  supplierName: values.supplierName || 'Cliente desconhecido', // ou qualquer outra informação relevante
// Adicionar o ID gerado no backend
  // Adicione outros campos conforme necessário
};

setFilteredData((prevData: any) => [newDocument, ...prevData]);
            //printFormData(itemToPrint, dataToPrint,user, printData);
            return;
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "Erro ao salvar o documento.");
            return
          }
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Erro ao salvar o documento:", error.message);
            message.error("Ocorreu um erro ao salvar o documento.", 3);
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
          const response = await fetch(`${URL_BASE}/compras/${saleId}`, {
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
              const updatedList = prevData.filter((item: any) => item.id !== saleId);
              const sortedData = updatedList.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente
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
            return;
          } else {
            console.error("Erro desconhecido ao excluir a venda:", error);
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
  
    if (!values || Object.keys(values).length === 0) {
      message.error("Preencha todos os campos necessários antes de confirmar.");
      return;
    }
  
    Modal.confirm({
      title: "Confirmação de Atualização da Venda",
      content: (
        <div>
          <p>Merchandise/Serviço: {(summary.merchandise || 0).toFixed(2)} MZN</p>
          <p>IVA: {(summary.iva || 0).toFixed(2)} MZN</p>
          <p>Desconto: {(summary.discount || 0).toFixed(2)} MZN</p>
          <p>Total: {(summary.total || 0).toFixed(2)} MZN</p>
        </div>
      ),
      onOk: async () => {
        if (!itemId) {
          message.error("ID do item não encontrado.");
          return;
        }
  
        setLoading(true);
        try {
          const Data = {
            selectedCurrency,
            empresa_id: companyId,
            documentNumber: values.documentNumber,
            documentType: values.documentType,
            series: values.seriesDescricao,
            supplierCode: values.supplierCode || "",
            supplierName: values.supplierName || "",
            address: values.address || "",
            nuit: values.supplierNuit,
            loadLocationId: values.loadLocation || "",
            unloadLocationId: values.unloadLocationId || "",
            total: summary.total,
            userId,
            items: Array.isArray(values.items)
              ? values.items.map((item) => ({
                  code: item.code,
                  descricao: item.descricao,
                  warehouse: item.warehouse,
                  batch: item.batch,
                  quantity: Number(item.quantity) || 0,
                  unitPrice: Number(item.unitPrice) || 0,
                  medida: item.medida,
                  discount: Number(item.discount) || 0,
                  iva: Number(item.iva) || 0,
                }))
              : [],
            paymentCondition: values.paymentCondition,
            loadingLocation: values.loadLocationId,
            unloadingLocation: values.unloadLocationId,
            emissionDate: moment().toISOString(),
          };
  
          const response = await fetch(`${URL_BASE}/compras/${itemId}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(Data),
          });
  
          if (response.status === 200) {
            const result = await response.json();
            if (result.success) {
              message.success("Documento atualizado com sucesso!", 3);
              form.resetFields();
              setSummary({
                merchandise: 0,
                iva: 0,
                discount: 0,
                total: 0,
              });
            } else {
              throw new Error(result.message || "Erro ao atualizar o documento.");
            }
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "Erro ao atualizar o documento.");
          }
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Erro ao atualizar o documento:", error.message);
            message.error(error.message, 3);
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
  
  const handleCurrencyChange = (value: string) => {
    setSelectedCurrency(value);
    console.log("Moeda selecionada:", value);
  };

  const editcompras = async (record: any, options: any, timeout: number) => { 
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    console.log(record)
    setDataToPrint(record);

    try {
      console.log("Iniciando busca de dados para venda:", record.id);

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
      setItemId(record.id);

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
        emissionDate: moment(record.emissionDate), // Formata a data usando moment
        createdAt: moment(record.createdAt),
        items, // Inclui os itens formatados
      };

  
      setItemId(record.id);
     
      form.setFieldsValue(formattedRecord);
      const data = form.getFieldsValue()
      console.log(data);
      setEditcompras(data)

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

  const Novo =()=>{
    form.resetFields()
    fetchNextCodigo(companyId)
  }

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
      dataIndex: "unitPrice",
      key: "unitPrice",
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
      title: "IVA (%)",
      dataIndex: "iva",
      key: "iva",
    },
  ];
  const handleRowClick = (record: any) => {
    editcompras(record, { method: "GET" }, 5000); // Função para editar compras
    setShowUpdateButton(true); // Exibe botão de atualização
    setSelectedCompras(record); // Salva o registro selecionado
  };

  return (
    <ErpLayout>
      <div className="min-h-screen flex flex-col md:p-14 px-">
        <div className=" flex ">
          <div className=" w-[70%] gap-50">
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              initialValues={{
                documentNumber: `${documentNumber}`,
                emissionDate: moment(),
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
                calculateSummary(allValues);
              }}
            >
              <div className=" bg-gray-50 md:p-5 p-2 rounded-lg">
                <div className="flex justify-between mb-6">
                  <div className=" fixed bottom-0 w-full grid grid-cols-5 md:hidden p-3 gap-5 z-50 bg-slate-200">
                    <Button
                      type="default"
                      icon={<FileAddOutlined />}
                      onClick={() => form.resetFields()}
                    ></Button>
                    <Button
                      icon={<SaveOutlined />}
                      onClick={() => form.submit()}
                      loading={loading}
                    ></Button>
                    <Button
                      icon={<PrinterOutlined />}
                      onClick={() => {
                        form.submit();
                      }}
                      loading={loading}
                    ></Button>
                    <Button type="default" onClick={saveDraftFunc}></Button>
                    <Button
                      type="default"
                      icon={<FileSearchOutlined />}
                      onClick={viewDraft}
                    ></Button>
                  </div>
                  <div className="md:flex gap-5 flex-wrap hidden">
                    <Button
                      type="default"
                      icon={<FileAddOutlined />}
                      onClick={Novo}
                    >
                      Novo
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
                    >
                      {"Guardar"}
                    </Button>

                    <Button
                      type="primary"
                      icon={<PrinterOutlined />}
                      onClick={() => {
                    //    printFormData(itemToPrint, dataToPrint,user,printData,logo);
                      }}
                      loading={loading}
                    >
                      Imprimir
                    </Button>
                    <Button type="primary" onClick={onClickConfirm}>
                      Atualizar
                    </Button>
                    <Button type="dashed" onClick={() => onDelete(itemId)}>
                      Anular
                    </Button>
                    <Button type="default" onClick={saveDraftFunc}>
                      Salvar como Rascunho
                    </Button>
                    <Button
                      type="default"
                      icon={<FileSearchOutlined />}
                      onClick={viewDraft} // Chamar função de visualizar rascunhos
                    >
                      Visualizar Rascunhos
                    </Button>
                  </div>

                  <Dropdown overlay={menu}>
                    <Button className="bg-darkBlue-500 hover:bg-darkBlue-600">
                      Outras Funções <DownOutlined />
                    </Button>
                  </Dropdown>
                </div>
                <Tabs defaultActiveKey="1" type="card" className="mb-6">
                  <TabPane tab="Documento" key="1">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Form.Item
                        name="documentType"
                        label="Tipo Doc."
                        className="col-span-1"
                        rules={[
                          {
                            required: true,
                            message:
                              "Por favor, selecione o tipo de documento.",
                          },
                        ]}
                        style={{ width: "100%" }}
                      >
                        <Select<string>
                          placeholder="Selecione o tipo de documento"
                          className="text-darkBlue-700"
                          dropdownClassName="bg-darkBlue-100"
                        >
                          <Option value="Proforma">Proforma</Option>
                          <Option value="Factura">Factura</Option>
                          <Option value="VD">VD</Option>
                          <Option value="Factura/VD">Factura/Recibo</Option>
                          <Option value="Guia de Marcha">Guia de Marcha</Option>
                          <Option value="Nota de Credito">
                            Nota de Credito
                          </Option>
                          <Option value="Nota de Debito">Nota de Debito</Option>
                          <Option value="Encomenda">Encomenda</Option>
                        </Select>
                      </Form.Item>

                      {/* 2. Número de Documento */}
                      <Form.Item
  name="documentNumber"
  label="Nº Doc."
  className="col-span-1"
  style={{ width: "100%" }}
>
  <Input className="border-darkBlue-500" />
</Form.Item>


                      {/* 3. Série */}
                      <Form.Item
                        name="seriesDescricao"
                        label="Série"
                        className="col-span-1"
                        rules={[
                          {
                            required: true,
                            message: "Por favor, selecione a série.",
                          },
                        ]}
                        style={{ width: "100%" }}
                      >
                        <Select<string>
                          placeholder="Selecione a série"
                          className="text-darkBlue-700"
                          dropdownClassName="bg-darkBlue-100"
                          loading={seriesOptions.length === 0}
                          showSearch
                          optionFilterProp="children"
                          filterOption={handleFilterOption}
                        >
                          {series.map((serie) => (
                            <Option key={serie.id} value={serie.id}>
                              {serie.ano}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>

                      <Form.Item
                        label="Data de Emissão"
                        name="emissionDate"
                        rules={[
                          {
                            required: true,
                            message: "Selecione a data de emissão!",
                          },
                        ]}
                      >
                        <DatePicker style={{ width: "100%" }} />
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
                                name={[record.name, "code"]}
                                fieldKey={[record.fieldKey, "code"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Campo obrigatório",
                                  },
                                ]}
                              >
                                <Select<string>
                                  showSearch
                                  style={{ width: 120 }}
                                  placeholder="Selecionar o artigo"
                                  onChange={(value: string) => {
                                    console.log(articles)
                                    const article = articles.find(
                                      (a) => a.codigo === value
                                      
                                    );
                                    if (article) {
                                      // Converter campos para os tipos esperados
                                      const unitPrice =
                                        Number(article.preco_venda) || 0;
                                      const armazem = warehouseOptions.find(
                                        (wh) =>
                                          wh.codigo === article.codigo_armazem
                                      );
                                      const warehouseId = armazem?.id;

                                      const newItems =
                                        form.getFieldValue("items") || [];
                                      newItems[record.name] = {
                                        ...newItems[record.name],
                                        descricao: article.descricao,
                                        unitPrice: unitPrice,
                                        warehouse: warehouseId,
                                        medida: article.medida,
                                        batch: article.descricao_lote || "", // Preencher o lote
                                        quantity: 1, // Definir quantidade padrão como 1
                                        iva: Number(article.iva) || 0, // Assumindo que 'iva' vem do artigo
                                        discount: 0, // Valor padrão
                                      };
                                      form.setFieldsValue({ items: newItems });
                                      console.log(
                                        `Artigo selecionado no índice ${record.name}:`,
                                        article
                                      );
                                    } else {
                                      const newItems =
                                        form.getFieldValue("items") || [];
                                      newItems[record.name] = {
                                        ...newItems[record.name],
                                        descricao: undefined,
                                        unitPrice: undefined,
                                        warehouse: undefined,
                                        medida: undefined,
                                        batch: undefined,
                                        quantity: undefined,
                                        iva: undefined,
                                        discount: undefined,
                                      };
                                      form.setFieldsValue({ items: newItems });
                                      console.log(
                                        `Artigo não encontrado para o valor selecionado: ${value}`
                                      );
                                    }
                                  }}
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
                                    message: "Descrição é obrigatória",
                                  },
                                ]}
                              >
                                <Input
                                  className="bg-gray-100 border-darkBlue-500"
                                  placeholder="Descrição do Artigo"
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
                                  placeholder="Opcional"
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
                            title: "P. Unit. (MZN)",
                            dataIndex: "unitPrice",
                            key: "unitPrice",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "unitPrice"]}
                                fieldKey={[record.fieldKey, "unitPrice"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Preço unitário é obrigatório",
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
                                    message: "Medida é obrigatória",
                                  },
                                ]}
                              >
                                <Input
                                  className="border-darkBlue-500"
                                  placeholder="Medida"
                                />
                              </Form.Item>
                            ),
                          },
                          {
                            title: "Desc. (%)",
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
                            title: "IVA (%)",
                            dataIndex: "iva",
                            key: "iva",
                            render: (_: any, record: any) => (
                              <Form.Item
                                name={[record.name, "iva"]}
                                fieldKey={[record.fieldKey, "iva"]}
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
                            title: "Ação",
                            key: "action",
                            render: (_: any, record: any) => (
                              <Button
                                type="link"
                                onClick={() => remove(record.name)}
                                className="text-red-500"
                              >
                                Remover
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
                              Adicionar Artigo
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

                    <div className="mt-6 w-full p-4 bg-gray-100 rounded-lg flex flex-col justify-end items-end">
                      <div>
                        <h2 className="text-xl font-bold">Resumo</h2>
                        <div className="flex flex-col summary">
                          <div>
                            <span>Merchandise/Serviço:</span>
                            <span>{summary.merchandise.toFixed(2)} MZN</span>
                          </div>
                          <div>
                            <span>IVA:</span>
                            <span>{summary.iva.toFixed(2)} MZN</span>
                          </div>
                          <div>
                            <span>Desconto:</span>
                            <span>{summary.discount.toFixed(2)} MZN</span>
                          </div>
                          <div className="font-bold">
                            <span>Total:</span>
                            <span>{summary.total.toFixed(2)} MZN</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabPane>
                  <TabPane tab="Dados do Fornecedor">
                    <div className="grid grid-cols-4 gap-3">
                      <Form.Item
                        label="Código/Fornecedor"
                        name="supplierCode"
                        rules={[
                          {
                            required: true,
                            message: "Insira o código do fornecedor!",
                          },
                        ]}
                      >
                        <Select
                          showSearch
                          placeholder="Selecione o fornecedor"
                          optionFilterProp="children"
                          onChange={(value) => {
                            const fornecedor = fornecedores.find(
                              (f) => f.codigo === value
                            );
                            if (fornecedor) {
                              form.setFieldsValue({
                                supplierCode: fornecedor.codigo,
                                supplierName: fornecedor.nome,
                                supplierComplement: fornecedor.provincia, // Corrigido para usar 'morada' ao invés de 'distrito'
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
                      <Form.Item label="Nome" name="supplierName">
                        <Input disabled />
                      </Form.Item>
                      <Form.Item label="Morada" name="supplierComplement">
                        <Input disabled />
                      </Form.Item>
                      <Form.Item label="Nuit" name="supplierNuit">
                        <Input disabled />
                      </Form.Item>
                    </div>
                  </TabPane>

                  {/* Tab 3: Condições & Logística */}
                  <TabPane tab="Carga" key="3">
                    <div className="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-4">
                      <Form.Item
                        label="Local de Carga"
                        name="loadLocation"
                        rules={[
                          {
                            required: true,
                            message: "Selecione o local de carga!",
                          },
                        ]}
                      >
                        <Select
                          placeholder="Selecione o Local de Carga"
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
                            }else{
                              form.setFieldsValue({
                                loadingLocation: comprasEdit?.loadLocationId,
                                nome_do_fornecedor: comprasEdit?.loadLocation,
                              });
                            }
                          }}
                        >
                          {armazens.map((armazem) => (
                            <Option key={armazem.id} value={armazem.id}>
                              {armazem.codigo}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Form.Item
                        label="Local de Descarrega"
                        name="unloadLocation"
                        rules={[
                          {
                            required: true,
                            message: "Selecione o local de descarrega!",
                          },
                        ]}
                      >
                        <Select
                          placeholder="Selecione o Local de Descarrega"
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
                            }else{
                              form.setFieldsValue({
                                unloadingLocation: comprasEdit?.unloadLocationId,
                                nome_do_fornecedor: comprasEdit?.unloadLocation,

                              })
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
                        label="Moeda"
                        name="currency"
                        rules={[
                          { required: true, message: "Selecione a moeda!" },
                        ]}
                      >
                        <Select
                          defaultValue="selecione uma moeda"
                          onChange={handleCurrencyChange}
                        >
                          <Option value="USD">USD</Option>
                          <Option value="MT">MT</Option>
                        </Select>
                      </Form.Item>
                      <Form.Item
                        label="Nº do Doc. Externo"
                        name="externalDocNumber"
                        rules={[
                          {
                            required: true,
                            message: "Insira o número do documento externo!",
                          },
                        ]}
                      >
                        <Input placeholder="Número Externo" />
                      </Form.Item>
                    </div>
                  </TabPane>
                </Tabs>

                {/* Botão de Submissão */}
              </div>
            </Form>
          </div>

          <div className="  rounded-lg p-5 w-[30%]">
            <Space direction="vertical" size="large" className="w-full">
              {/* Campo de pesquisa */}
              <Input.Search
                placeholder="Pesquise por código ou descrição"
                allowClear
                enterButton="Pesquisar"
                size="large"
                onSearch={handleSearch}
                onChange={(e) => handleSearch(e.target.value)} // Filtra enquanto o usuário digita
              />

              {/* Tabela */}
              {loading ? (
                <Spin tip="Carregando armazéns..." />
              ) : (
                <Table
                  columns={[
                    {
                      title: "numero",
                      dataIndex: "documentNumber",
                      key: "documentNumber",
                    },
                    {
                      title: "Tipo",
                      dataIndex: "documentType",
                      key: "documentType",
                    },
                    {
                      title: "Fornecedor",
                      dataIndex: "supplierName",
                      key: "supplierName",
                    },
                  ]}
                  dataSource={filteredData}
                  rowKey="id"
                  scroll={{ x: "max-content" }}
                  pagination={{
                    pageSize: 5,
                    showSizeChanger: false,
                    showQuickJumper: true,
                  }}
                  onRow={(record) => ({
                    onClick: () => handleRowClick(record),
                  })}
                  rowClassName="hover-row"
                  style={{
                    cursor: "pointer",
                  }}
                />
              )}
            </Space>
            <Space>
              {/* Contêiner para impressão do resumo */}
              <div
                id="print-summary"
                style={{ display: "none" }}
                className=" flex justify-end bg-blue-600"
              >
                <h2>Resumo do Documento</h2>
                <div className="summary">
                  <div>
                    <span>Merchandise/Serviço:</span>
                    <span>{summary.merchandise.toFixed(2)} MZN</span>
                  </div>
                  <div>
                    <span>IVA:</span>
                    <span>{summary.iva.toFixed(2)} MZN</span>
                  </div>
                  <div>
                    <span>Desconto:</span>
                    <span>{summary.discount.toFixed(2)} MZN</span>
                  </div>
                  <div className="font-bold">
                    <span>Total:</span>
                    <span>{summary.total.toFixed(2)} MZN</span>
                  </div>
                </div>
              </div>
            </Space>
          </div>
        </div>

        {/* Drawer para Visualizar os Rascunhos */}
        <Drawer
          title="Visualizar Rascunhos"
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
                        form.setFieldsValue(draft.data);
                        calculateSummary(draft.data);
                        setIsViewDraftVisible(false);
                        message.success("Rascunho carregado com sucesso!", 3);
                      }}
                    >
                      Carregar
                    </Button>,
                    <Popconfirm
                      title="Tem certeza que deseja excluir este rascunho?"
                      onConfirm={() => deleteDraft(draft.id)}
                      okText="Sim"
                      cancelText="Não"
                    >
                      <Button type="link" danger>
                        Excluir
                      </Button>
                    </Popconfirm>,
                  ]}
                >
                  <List.Item.Meta
                    title={draft.name}
                    description={`Salvo em: ${moment(Number(draft.id)).format(
                      "DD/MM/YYYY HH:mm"
                    )}`}
                  />
                </List.Item>
              )}
            />
          ) : (
            <p>Nenhum rascunho disponível.</p>
          )}
        </Drawer>
      </div>
    </ErpLayout>
  );
};

export default SalesForm;
