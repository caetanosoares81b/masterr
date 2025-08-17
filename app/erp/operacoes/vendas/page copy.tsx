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
} from "antd";
import { DownOutlined, FileAddOutlined, FileSearchOutlined, MenuFoldOutlined, PrinterOutlined, SaveOutlined, SelectOutlined } from "@ant-design/icons";
import {
  Client,
  Article,
  PaymentCondition,
  Item,
  Summary,
} from "./types"; // Certifique-se de que as interfaces estão corretas
import moment from "moment";
import ErpLayout from "@/components/admin/erpl4tout";
import type { SelectProps } from "antd";

import { FormListFieldData } from "antd/es/form";
import type { ColumnsType } from "antd/es/table";
import {jwtDecode} from "jwt-decode"; // Importação corrigida para o padrão ES6
import { GlobalForm } from "@/components/formBg";

// Interface para o payload do token
interface TokenPayload {
  id: string;
  exp?: number; // Campo de expiração opcional
  // Outros campos conforme necessário
}

// Interface para os valores do formulário
interface FormValues {
  documentType: string;
  documentNumber: string;
  series: string; // Armazena o ID da série
  clientCode: string;
  clientName: string;
  address: string;
  nuit: string;
  items: Item[];
  paymentCondition: string;
  loadingLocation: string;
  unloadingLocation: string;
  emissionDate: moment.Moment;
}

// Interface para Series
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

const { Option } = Select;
const { TabPane } = Tabs;

// Definição da função filterOption com type assertion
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
  const [paymentConditions, setPaymentConditions] = useState<PaymentCondition[]>(
    []
  );
  const [warehouseOptions, setWarehouseOptions] = useState<Armazem[]>([]); // Estado para armazéns
  const [seriesOptions, setSeriesOptions] = useState<Series[]>([]); // Estado para séries
  const [summary, setSummary] = useState<Summary>({
    merchandise: 0,
    iva: 0,
    discount: 0,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null); // Estado para armazenar o user_id
  const [isViewDraftVisible, setIsViewDraftVisible] = useState<boolean>(false); // Estado para o Drawer de visualização dos rascunhos
  const [draftData, setDraftData] = useState<Array<{ id: string; name: string; data: FormValues }> | null>(null); // Lista de rascunhos para exibir no Drawer
  const [quantity, setquantity] = useState<any>()
  const [unitPrice, setunitPrice] = useState<any>()
  const [discount, setdiscount] = useState<any>()
  const [iva, setIva] = useState<any>()
 
  

 
  // URLs dos Endpoints do Backend
 const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE // Remova a barra final para evitar URLs como /clients/null


 const fetchSeries = async () => {
  try {
    console.log("Buscando séries para userId:", userId);
    const res = await fetch(`${URL_BASE}/series/${companyId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
      },
    });
    if (res.ok) {
      const data: Serie[] = await res.json();
      setSeries(data);
      console.log("Séries carregadas:", data);
    } else {
      throw new Error('Erro ao buscar séries');
    }
  } catch (error) {
    console.error("Erro em fetchSeries:", error);
    message.error('Não foi possível carregar as séries.');
  }
};

 useEffect(() => {
  const company = JSON.parse(localStorage.getItem("companyData") || "");
  try {
    if (company) {
      setCompanyId(company.id);
      fetchSeries();
      
    }
  } catch (error) {
    console.log(error);
  }
}, [companyId]);
  // Função para extrair o user_id do token
  useEffect(() => {
    const token = localStorage.getItem("token"); // Substitua 'token' pela chave correta, se necessário
    console.log("Token encontrado:", token); // Log para depuração
    if (token) {
      try {
        const decoded: TokenPayload = jwtDecode(token);
        setUserId(decoded.id);
        console.log("User ID:", decoded.id); // Opcional: para verificar se está correto
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
        message.error("Token inválido. Por favor, faça login novamente.", 3);
        // Opcional: Redirecionar para a página de login
        window.location.href = "/login";
      }
    } else {
      console.warn("Token não encontrado no localStorage.");
      message.warning("Usuário não autenticado. Por favor, faça login.", 3);
      // Opcional: Redirecionar para a página de login
      window.location.href = "/login";
    }
  }, []);

  // Função para buscar dados do backend
  useEffect(() => {
    // Apenas buscar dados se userId estiver disponível
    if (!userId) {
      console.log("userId não disponível. Requisições de dados não serão feitas.");
      return;
    }

    const fetchData = async () => {
      try {
        console.log("Iniciando busca de dados para userId:", userId);

        // Buscar Clientes
        const clientsResponse = await fetch(`${URL_BASE}/clientes/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });
        console.log("Requisição para clientes:", `${URL_BASE}/clientes/${companyId}`);
        if (!clientsResponse.ok) {
          throw new Error("Erro ao buscar clientes");
        }
        const clientsData: Client[] = await clientsResponse.json();
        setClients(clientsData);
        console.log("Clientes obtidos:", clientsData);

        // Buscar Artigos
        const articlesResponse = await fetch(`${URL_BASE}/artigosbyuser/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });
        console.log("Requisição para artigos:", `${URL_BASE}/artigosbyuser/${companyId}`);
        if (!articlesResponse.ok) {
          throw new Error("Erro ao buscar artigos");
        }
        const articlesData: Article[] = await articlesResponse.json();
        setArticles(articlesData);
        console.log("Artigos obtidos:", articlesData);

        // Buscar Armazéns
        const warehousesResponse = await fetch(`${URL_BASE}/armazens/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });
        console.log("Requisição para armazéns:", `${URL_BASE}/armazens/${companyId}`);
        if (!warehousesResponse.ok) {
          throw new Error("Erro ao buscar armazéns");
        }
        const warehousesData: Armazem[] = await warehousesResponse.json();
        setWarehouseOptions(warehousesData);
        console.log("Armazéns obtidos:", warehousesData);

        // Buscar Séries
        const seriesResponse = await fetch(`${URL_BASE}/series/${companyId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
         })
         console.log("Requisição para séries:", `${URL_BASE}/series/${companyId}`);
         if (!seriesResponse.ok) {
          throw new Error("Erro ao buscar séries");
        }
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.error("Erro ao buscar dados:", error.message);
          message.error("Não foi possível carregar os dados. Por favor, recarregue a página.", 3);
        } else {
          console.error("Erro desconhecido ao buscar dados:", error);
          message.error("Ocorreu um erro desconhecido. Por favor, tente novamente.", 3);
        }
      }
    };

    fetchData();
  }, [userId]); // Dependência adicionada

  // Função para buscar informações do cliente selecionado
  const handleClientSearch = (value: string) => {
    const client = clients.find((c) => c.codigo === value); // Corrigido para c.codigo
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
      message.warning("Cliente não encontrado. Por favor, selecione um cliente válido.", 3);
    }
  };

  // Função para calcular o resumo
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

    // Refatorando com reduce para melhor legibilidade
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

  // Função para obter todos os rascunhos salvos
  const getAllDrafts = (): Array<{ id: string; name: string; data: FormValues }> => {
    const drafts = localStorage.getItem("salesFormDrafts");
    return drafts ? JSON.parse(drafts) : [];
  };

  // Função para salvar um novo rascunho
  const saveNewDraft = (data: FormValues) => {
    const drafts = getAllDrafts();
    const newDraft = {
      id: Date.now().toString(), // Usando timestamp como ID único
      name: `Rascunho - ${moment().format("DD/MM/YYYY HH:mm")}`,
      data,
    };
    drafts.push(newDraft);
    localStorage.setItem("salesFormDrafts", JSON.stringify(drafts));
    message.success("Rascunho salvo com sucesso!", 3);
  };

  // Função para excluir um rascunho pelo ID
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

  // Função para salvar o rascunho
  const saveDraftFunc = () => {
    const values = form.getFieldsValue();
    saveNewDraft(values);
  };

  // Função para visualizar a lista de rascunhos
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
        onCancel: () => {
          // Opcional: pode manter os rascunhos ou realizar outra ação
        },
      });
    }
  }, []);

  // Função para imprimir o resumo
  const printSummary = () => {
    const printContent = document.getElementById("print-summary");
    if (printContent) {
      const WindowPrt = window.open("", "", "width=800,height=600");
      WindowPrt?.document.write(`
        <html>
          <head>
            <title>Resumo do Documento</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h2 { text-align: center; }
              .summary { margin-top: 20px; }
              .summary div { display: flex; justify-content: space-between; margin-bottom: 10px; }
              .summary div.font-bold { font-weight: bold; }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      WindowPrt?.document.close();
      WindowPrt?.focus();
      WindowPrt?.print();
      WindowPrt?.close();
    } else {
      message.error("Não foi possível localizar o conteúdo para impressão.", 3);
    }
  };

  // Manipulação do envio do formulário
  const onFinish = async (values: FormValues) => {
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
            userId, // ID do usuário
            documentNumber,
            documentType: values.documentType,
            series: values.series, // ID da série
            clientCode: values.clientCode,
            items: values.items.map((item) => ({
              code: item.code,
              descricao: item.descricao,
              warehouse: item.warehouse, // ID do armazém
              batch: item.batch,
              quantity: Number(item.quantity) || 0,
              unitPrice: Number(item.unitPrice) || 0, // Já é número
              medida: item.medida,
              discount: Number(item.discount) || 0,
              iva: Number(item.iva) || 0,
              // Adicione outros campos conforme necessário
            })),
            paymentCondition: values.paymentCondition,
            loadingLocation: values.loadingLocation,
            unloadingLocation: values.unloadingLocation,
            emissionDate: moment().toISOString(),
          };

          console.log("Dados para envio:", saleData);

          // Enviar dados para o backend
          const response = await fetch(`${URL_BASE}/criardocumenmtos`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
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
            printSummary();
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "Erro ao salvar o documento.");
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

  // Menu para "Outras Funções"
  const menu = (
    <Menu>
      <Menu.Item key="1">Desbloquear</Menu.Item>
      <Menu.Item key="2">Converter</Menu.Item>
      <Menu.Item key="3">Estornar</Menu.Item>
    </Menu>
  );

  // Colunas para o Drawer de Visualização dos Rascunhos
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

  return (
    <ErpLayout>
   <div className="min-h-screen flex flex-col md:p-14 px-">
        {/* Cabeçalho com Botões e Menu */}
     

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            documentNumber: documentNumber,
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

            <Button type="default" icon={<FileAddOutlined />}   onClick={() => form.resetFields()}
                >
                 
                </Button>
                <Button icon={<SaveOutlined />}    onClick={() => form.submit()}
                  loading={loading}
                >
                 
                </Button>
                <Button  icon={<PrinterOutlined />}    onClick={() => {
                    form.submit();
                    // A impressão já é chamada no onFinish após salvar
                  }}
                  loading={loading}>
                  
                </Button>
                <Button type="default" onClick={saveDraftFunc} >
                  
                </Button>
                <Button type="default" icon={<FileSearchOutlined />}     onClick={viewDraft} // Chamar função de visualizar rascunhos
                >
                
                </Button>
              
            </div>
            <div className="md:flex gap-5 flex-wrap hidden">
                <Button type="default" icon={<FileAddOutlined />}   onClick={() => form.resetFields()}
                >
                  Novo
                </Button>
                <Button type="primary" icon={<SaveOutlined />}    onClick={() => form.submit()}
                  loading={loading}
                >
                  Gravar
                </Button>
                <Button type="primary" icon={<PrinterOutlined />}    onClick={() => {
                    form.submit();
                    // A impressão já é chamada no onFinish após salvar
                  }}
                  loading={loading}>
                  Gravar e Imprimir
                </Button>
                <Button type="default" onClick={saveDraftFunc} >
                  Salvar como Rascunho
                </Button>
                <Button type="default" icon={<FileSearchOutlined />}     onClick={viewDraft} // Chamar função de visualizar rascunhos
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
          {/* Tabs para separar o formulário em seções */}
          <Tabs defaultActiveKey="1" type="card" className="mb-6">

        
            {/* Tab 1: Informações do Documento */}
            <TabPane tab="Documento" key="1">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {/* 1. Tipo de Documento */}
                <Form.Item
                  name="documentType"
                  label="Tipo Doc."
                  className="col-span-1"
                  rules={[
                    {
                      required: true,
                      message: "Por favor, selecione o tipo de documento.",
                    },
                  ]}
                  style={{width:"100%"}}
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
                    <Option value="Nota de Credito">Nota de Credito</Option>
                    <Option value="Nota de Debito">Nota de Debito</Option>
                    <Option value="Encomenda">Encomenda</Option>
                  </Select>
                </Form.Item>

                {/* 2. Número de Documento */}
                <Form.Item
                  name="documentNumber"
                  label="Nº Doc."
                  className="col-span-1"
                  style={{width:"100%"}}
                
                >
                  <Input
                    className="border-darkBlue-500"
                    value={documentNumber}
                
                  />
                </Form.Item>

                {/* 3. Série */}
                <Form.Item
                  name="series"
                  label="Série"
                  className="col-span-1"
                  rules={[
                    { required: true, message: "Por favor, selecione a série." },
                  ]}
                  style={{width:"100%"}}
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

                  const columns: ColumnsType<any> = [
                    {
                      title: "Art.",
                      dataIndex: "code",
                      key: "code",
                      render: (_: any, record: any, index: number) => (
                        <Form.Item
                          name={[record.name, "code"]}
                          fieldKey={[record.fieldKey, "code"]}
                          rules={[
                            { required: true, message: "Campo obrigatório" },
                          ]}
                        >
                          <Select<string>
                            showSearch
                            style={{ width: 120 }}
                            placeholder="Selecionar o artigo"
                            onChange={(value: string) => {
                              const article = articles.find(
                                (a) => a.codigo === value
                              );
                              if (article) {
                                // Converter campos para os tipos esperados
                                const unitPrice =
                                  Number(article.preco_venda) || 0;
                                const armazem = warehouseOptions.find(
                                  (wh) => wh.codigo === article.codigo_armazem
                                );
                                const warehouseId = armazem
                                  ? armazem.id.toString()
                                  : "";

                                const newItems = form.getFieldValue("items") || [];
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
                              <Option key={article.codigo} value={article.codigo}>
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
                          rules={[
                            {
                              required: true,
                              type: "number",
                              min: 1,
                              message: "Quantidade mínima 1",
                            },
                          ]}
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
            style={{ marginBottom: '10px' }}
          >
            Adicionar Artigo
          </Button>
                 
                      <Table
                        dataSource={dataSource}
                        columns={columns}
                        pagination={false}
                        rowKey="key"
                        className="mb-4"
                        scroll={{ x: "max-content" }}
                        bordered
                      />

                      <Form.Item>
                        
                      </Form.Item>
                    </>
                  );
                }}
              </Form.List>

              <div className="mt-6 w-full p-4 bg-gray-100 rounded-lg flex flex-col justify-end items-end">
                <div>
                <h2 className="text-xl font-bold">
                  Resumo
                </h2>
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
            <TabPane tab="Dados do Cliente">

            <div className="grid grid-cols-4 gap-3">
                   {/* 4. Código do Cliente */}
                   <Form.Item
                  name="clientCode"
                  label="Cod"
                  rules={[
                    { required: true, message: "Código do cliente é obrigatório." },
                  ]}
                  style={{width:"100%"}}
                >
                  <Select<string>
                    showSearch
                    placeholder="Selecione o cliente"
                    onChange={handleClientSearch}
                    className="text-darkBlue-700"
                    dropdownClassName="bg-darkBlue-100"
                    optionFilterProp="children"
                    filterOption={handleFilterOption}
                  >
                    {clients.map((client) => (
                      <Option key={client.codigo} value={client.codigo}>
                        {`${client.codigo} - ${client.nome}`} {/* Exibindo o nome do cliente */}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                {/* 5. Nome do Cliente */}
                <Form.Item
                  name="clientName"
                  label="N/Cliente"
                  rules={[
                    { required: true, message: "Nome do cliente é obrigatório." },
                  ]}
                  style={{width:"100%"}}
                >
                  <Input readOnly className="bg-gray-100 border-darkBlue-500" />
                </Form.Item>

                {/* 6. Morada */}
                <Form.Item
                  name="address"
                  label="Morada"
                  rules={[
                    { required: true, message: "Morada é obrigatória." },
                  ]}
                  style={{width:"100%"}}
                >
                  <Input readOnly className="bg-gray-100 border-darkBlue-500" />
                </Form.Item>

                {/* 7. NUIT */}
                <Form.Item
                  name="nuit"
                  label="NUIT"
                  rules={[
                    { required: true, message: "NUIT é obrigatória." },
                  ]}
                  style={{width:"100%"}}
                >
                  <Input className="bg-gray-100 border-darkBlue-500" />
                </Form.Item>
                </div>


            </TabPane>

            {/* Tab 3: Condições & Logística */}
            <TabPane tab="Condições & Logística" key="3">
              <div className="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-4">
                {/* 5. Condições de Pagamento */}
                <Form.Item
                  name="paymentCondition"
                  label="Cond. Pag."
                  rules={[
                    {
                      required: true,
                      message: "Condição de pagamento é obrigatória.",
                    },
                  ]}
                  className="col-span-2"
                 >
                  <Select<string>
                    placeholder="Selecione a condição de pagamento"
                    className="text-darkBlue-700"
                    dropdownClassName="bg-darkBlue-100"
                    optionFilterProp="children"
                    filterOption={handleFilterOption}
                  >
                    <Option value="parcial">Parcial</Option>
                    <Option value="completo">Completo</Option>
                  </Select>
                </Form.Item>

                {/* 6. Carga/Descarga */}
                <Form.Item
                  name="loadingLocation"
                  label="Local Carg."
                  rules={[
                    {
                      required: true,
                      message: "Local de carregamento é obrigatório",
                    },
                  ]}
                  className="col-span-2"
                 >
                  <Input
                    placeholder="Local de Carregamento"
                    className="border-darkBlue-500"
                  />
                </Form.Item>
                <Form.Item
                  name="unloadingLocation"
                  label="Local Desc."
                  rules={[
                    {
                      required: true,
                      message: "Local de descarregamento é obrigatório",
                    },
                  ]}
                  className="col-span-2"
                 >
                  <Input
                    placeholder="Local de Descarregamento"
                    className="border-darkBlue-500"
                  />
                </Form.Item>
              </div>
            </TabPane>
          </Tabs>
          

          {/* Botão de Submissão */}
          </div>
        </Form>

        {/* Contêiner para impressão do resumo */}
        <div id="print-summary" style={{ display: "none" }} className=" flex justify-end bg-blue-600">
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
                    description={`Salvo em: ${moment(Number(draft.id)).format("DD/MM/YYYY HH:mm")}`}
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
