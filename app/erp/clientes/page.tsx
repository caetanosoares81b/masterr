/** @format */

"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
    CloseOutlined,
    DeleteOutlined,
    DownOutlined,
    EditOutlined,
    FilePdfFilled,
    PrinterOutlined,
    SaveOutlined,
    DollarOutlined,
    CreditCardOutlined,
    TransactionOutlined,
    PhoneOutlined,
    MailOutlined,
    UserOutlined,
    IdcardOutlined,
    FlagOutlined,
    EnvironmentOutlined,
    HomeOutlined,
    NumberOutlined,
} from "@ant-design/icons";
import {
    Button,
    Form,
    Typography,
    Space,
    message,
    Table,
    Input,
    Popconfirm,
    Spin,
    Row,
    Col,
    Select,
    Divider,
    Menu,
    Dropdown,
    InputNumber,
    theme,
} from "antd";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";

import { printClientData, printFormData } from "./components/print";
import { decode } from "jsonwebtoken";
import { Client } from "../operacoes/vendas/types";
import { useLanguage } from "@/app/context/LanguageContext";
import { useLogin } from "@/app/context/AuthContext";

type DecodedToken = {
    isAdmin: string | null;
    plano: any;
    empresa_id: any;
    empresa: any;
    nome: string;
    id: string;
    permissions?: {
        clientes?: {
            create?: boolean;
            edit?: boolean;
            view?: boolean;
        };
    };
};

const provinciasDeMocambique = [
    'Cabo Delgado', 'Gaza', 'Inhambane', 'Manica', 'Maputo', 'Maputo Cidade',
    'Nampula', 'Niassa', 'Sofala', 'Tete', 'Zambézia'
];
const { Option } = Select;

type ClientFormValues = {
    codigo: string;
    nome: string;
    provincia: string;
    distrito?: string;
    bairro?: string;
    numero?: string;
    nuit?: string;
    telefone1: string;
    telefone2?: string;
    email?: string;
    tipo_pagamento?: string;
    forma_pagamento?: string;
    credito:number;
};

interface ClientData extends ClientFormValues {
    key: number;
    user_id: number;
    created_at?: string;
    updated_at?: string | null;
    id: number
}
export default function Clientes() {
    const { Title } = Typography;
    const [form] = Form.useForm<ClientFormValues>();
    const [clients, setClients] = useState<ClientData[]>([]);
    const [editingClient, setEditingClient] = useState<ClientData | null>(null);
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [printData, setPrintData] = useState<Empresa>();
    const [companyId, setCompanyId] = useState<any>();
    const [user, setUser] = useState<string | null>(null);
    const [selectedCliente, setSelectedCliente] = useState<Client | null>(null);
    const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
      const { language } = useLanguage();
    const { token } = theme.useToken();
    const[logo, setLogo] = useState<string | null>(null);
    const [permissionCreate, setPermissionCreate] = useState(false);
    const [permissionEdit, setPermissionEdit] = useState(false);
    const [permissionView, setPermissionView] = useState(false);
    const backgroundColor = token.colorBgContainer;
    const { token: authToken, logout, isAuthenticated } = useLogin();

    const loadClientes = async (companyId: any, token: string) => {
        if (!companyId) return;
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/clientes/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) {
                const errorData = await response.json();
                console.log("error", errorData);
                throw new Error(errorData.message || language === "pt" ? "Erro ao carregar os clientes" : "Error loading clients");
            }
            const data: ClientData[] = await response.json();
            const sortedData = data.sort((a, b) => b.id - a.id);
            setClients(sortedData);
        } catch (error: any) {
            console.error(language === "pt" ? "Erro ao carregar os clientes:" : "Error loading clients:", error.message);
                message.error(error.message)
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
  if (!authToken) return; // If no token, do nothing
  
  try {
    const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
    console.log(decodedUser);

    const companyData = localStorage.getItem("companyData");
    const storedLogo = localStorage.getItem("logoImage");

    if (storedLogo) {
      setLogo(storedLogo);
      console.log(storedLogo);
    }

    if (decodedUser.isAdmin && companyData) {
      const companyDataJson = JSON.parse(companyData);
      setPermissionCreate(true);
      setPermissionEdit(true);
      setPermissionView(true);
      setUserId(null);
      setUser("admin");
      setLogo(companyDataJson.logotipoUrl);
      setCompanyId(companyDataJson.id);
      setPrintData(companyDataJson);
      if (companyDataJson.id && authToken) {
        loadClientes(companyDataJson.id, authToken);
      }
      return; // Prevents further modifications
    }

    if (decodedUser.permissions?.clientes) {
      const { create, edit, view } = decodedUser.permissions.clientes;

      // Ensures true is never changed to false
      setPermissionCreate(!!create);
      setPermissionEdit(!!edit);
      setPermissionView(!!view);

      setUser(decodedUser.nome);
      setUserId(decodedUser.id);
      setCompanyId(decodedUser.empresa_id);
      setPrintData(decodedUser.empresa);
      if (decodedUser.empresa_id && authToken) {
        loadClientes(decodedUser.empresa_id, authToken);
      }
    }
  } catch (error) {
    console.error("Erro ao decodificar o token:", error);
  }
}, [authToken]); // Re-runs if token changes

// Lógica de habilitar/desabilitar
let disableNew = true;
let disableSave = true;
let disableUpdate = true;
let disableCancel = true;
let disablePrint = true;

if (permissionCreate) {
  disableNew = false;
  disableSave = false;
  disablePrint = false;
}
if (permissionEdit) {
  disableUpdate = false;
  disablePrint = false;
}
if (permissionView) {
  disablePrint = false;
}

  const createClient = async (values: ClientFormValues, companyId: any, token: string) => {
      setLoading(true);
      try {
          const url = `${URL_BASE}/clientes`;
            const armazemData = { ...values, user_id: userId, empresa_id: companyId };

          const response = await fetch(url, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(armazemData),
          });

           if (response.status === 400) {
            const responseData = await response.json();
            message.error(`${responseData.error}`);
            return;
        }

          if (!response.ok) {
              const errorData = await response.json();
              console.error("Erro do backend:", errorData);
              throw new Error(errorData.message || language === "pt" ? "Erro ao criar o cliente" : "Error creating client");
          }

          message.success(language === "pt" ? "Cliente cadastrado com sucesso!" : "Client registered successfully!");
          setEditingClient(null);
          form.resetFields();
          await loadClientes(companyId, token);

      } catch (error: any) {
          console.error(language === "pt" ? "Erro ao criar o cliente:" : "Error creating client:", error.message);
            message.error(error.message);
      } finally {
          setLoading(false);
      }
  };


    const updateClient = async (values: ClientFormValues, companyId: any, token: string) => {
        setLoading(true);
        try {
            const url = `${URL_BASE}/clientes/${editingClient?.id}`;
            const armazemData = { ...values, user_id: userId, empresa_id: companyId };

            const response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(armazemData),
            });

            if (response.status === 400) {
                const responseData = await response.json();
                message.error(`${responseData.error}`);
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Erro do backend:", errorData);
              throw new Error(errorData.message || language === "pt" ? "Erro ao atualizar o cliente" : "Error updating client");
            }

            message.success(language === "pt" ? "Cliente atualizado com sucesso!" : "Client updated successfully!");
            setEditingClient(null);
            form.resetFields();
           await loadClientes(companyId, token);
        } catch (error: any) {
             console.error(language === "pt" ? "Erro ao atualizar o cliente:" : "Error updating client:", error.message);
            message.error(error.message);
        } finally {
            setLoading(false);
        }
    };


    const onFinish = async (values: ClientFormValues) => {
        setLoading(true);
        const token = localStorage.getItem("user");
        if (companyId && token) {
          if (editingClient) {
                await updateClient(values, companyId, token);
            } else {
                await createClient(values, companyId, token);
            }

        }
        setLoading(false);
    };


    const deleteCliente = async (id: number, companyId: any, token: string) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/clientes/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) {
                const errorData = await response.json();
                console.log("error", errorData)

                throw new Error(errorData.message || language === "pt" ? "Erro ao excluir o cliente" : "Error deleting client");
            }
             message.success(language === "pt" ? "Cliente excluído com sucesso!" : "Client deleted successfully!");
            loadClientes(companyId, token)
        } catch (error: any) {
            console.error(language === "pt" ? "Erro ao excluir o cliente:" : "Error deleting client:", error.message);
             message.error(error.message);
        } finally {
            setLoading(false);
        }
    };


    const handleEdit = (record: ClientData) => {
        setEditingClient(record);
        form.setFieldsValue(record);
    };

    const handleMenuClick = ({ key }: any) => {
       
        if (key === "printCurrent") {
            if (!selectedCliente) {
                message.warning(language === "pt" ? "Selecione um item" : "Select an item");
                return;
            }
            printFormData(selectedCliente, printData, user,logo);
        } else if (key === "printAll") {
            printClientData(clients, printData, user, logo);
        }
    };
    const menu = (
        <Menu onClick={handleMenuClick}>
            <Menu.Item key="printCurrent">
                  {language === "pt" ? "Imprimir Item Atual" : "Print Current Item"}
            </Menu.Item>
            <Menu.Item key="printAll">
                {language === "pt" ? "Imprimir Tudo" : "Print All"}
            </Menu.Item>
        </Menu>
    );
    const handleSearch = (value: string) => {
        const token = localStorage.getItem("user");
        if (companyId && token) {
            loadClientes(companyId, token);
            if (value) {
                setClients(
                    clients.filter(
                        ({ codigo, nome }) =>
                            codigo.toLowerCase().includes(value.toLowerCase()) ||
                            nome.toLowerCase().includes(value.toLowerCase())
                    )
                );
            }
        }
    };

    if (permissionCreate && permissionEdit && permissionView) {
        // Se create, edit e view forem todos true, habilita todos os botões
        disableNew = false;
        disableUpdate = false;
        disableCancel = false;
        disablePrint = false;
    } else if (permissionCreate) {
        // create => habilita todos, exceto atualizar
        disableNew = false;
        disableUpdate = true;
        disableCancel = false;
        disablePrint = false;
    } else if (permissionEdit) {
        // edit => habilita apenas o botão atualizar
        disableNew = true;
        disableUpdate = false;
        disableCancel = true;
        disablePrint = true;
    } else if (permissionView) {
        // view => desabilita todos os botões
        disableNew = true;
        disableUpdate = true;
        disableCancel = true;
        disablePrint = true;
    }

    return (
        <ErpLayout>
            <div className="flex justify-center items-center ">
                <GlobalForm style={{backgroundColor:backgroundColor}}>
                    <div className="w-full bg-gray-50 rounded-lg md:p-5"  style={{backgroundColor:backgroundColor}}>
                        <Space direction="vertical" size="large" className="w-full">
                            <GlobalForm>
                            <Spin spinning={loading} tip={language === "pt" ? "Carregando " : "Loading "}>
                                <Form
                                    form={form}
                                    name="Clientes_form"
                                    layout="vertical"
                                    onFinish={onFinish}
                                    initialValues={{ credito: 1000000 }} // Valor inicial como número
                                    className="flex flex-col gap-5"
                                >
                                  
                                    <div className=" md:p-5">
                                        <div className="w-full flex justify-start gap-5">
                                            <Form.Item>
                                                <Button
                                                    type="primary"
                                                    icon={<FilePdfFilled />}
                                                     style={{
                                                         borderRadius: "6px",
                                                         backgroundColor: token?.colorPrimary,
                                                        borderColor: token?.colorPrimary,
                                                     }}
                                                    disabled={disableNew}
                                                    onClick={() => {
                                                        form.resetFields();
                                                        setEditingClient(null);
                                                        setSelectedCliente(null)
                                                    }}
                                                >
                                                    <div className=" hidden md:block">{language === "pt" ? "Novo" : "New"}</div>
                                                </Button>
                                            </Form.Item>

                                            <Form.Item>
                                                <Button
                                                    type="primary"
                                                    icon={editingClient ? <EditOutlined /> : <SaveOutlined />}
                                                    loading={loading}
                                                    htmlType="submit"
                                                    style={{
                                                        borderRadius: "6px",
                                                        backgroundColor: token?.colorPrimary,
                                                         borderColor: token?.colorPrimary,
                                                    }}
                                                    disabled={disableSave}
                                                >
                                                    <div className=" hidden md:block">{editingClient ? language === "pt" ? "Atualizar" : "Update" : language === "pt" ? "Guardar" : "Save"}</div>
                                                </Button>
                                            </Form.Item>

                                            <Form.Item>
                                                <Popconfirm
                                                    title={language === "pt" ? "Tem certeza que deseja excluir este cliente?" : "Are you sure you want to delete this client?"}
                                                    onConfirm={() => {
                                                        if (editingClient && companyId) {
                                                            const token = localStorage.getItem("user");
                                                            if (token) {
                                                                deleteCliente(editingClient.id, companyId, token)
                                                            }
                                                        } else {
                                                            message.warning(language === "pt" ? "Selecione um cliente para anular" : "Select a client to cancel");
                                                            return;
                                                        }
                                                    }
                                                    }
                                                    okText={language === "pt" ? "Sim" : "Yes"}
                                                    cancelText={language === "pt" ? "Não" : "No"}
                                                >
                                                    <Button
                                                        type="primary"
                                                        icon={<CloseOutlined />}
                                                        disabled={disableCancel || !editingClient}
                                                        style={{
                                                            borderRadius: "6px",
                                                               backgroundColor: token?.colorPrimary,
                                                                borderColor: token?.colorPrimary,
                                                        }}
                                                    >
                                                        <div className=" hidden md:block">{language === "pt" ? "Anular" : "Cancel"}</div>
                                                    </Button>
                                                </Popconfirm>
                                            </Form.Item>
                                            <Form.Item>
                                                <Dropdown overlay={menu} trigger={["click"]}>
                                                    <Button
                                                        type="primary"
                                                        style={{
                                                            borderRadius: "6px",
                                                            backgroundColor: token?.colorPrimary,
                                                             borderColor: token?.colorPrimary,
                                                        }}
                                                        disabled={disablePrint}
                                                    >
                                                        <PrinterOutlined />{" "}
                                                        <div className=" hidden md:block">{language === "pt" ? "Imprimir" : "Print"}</div>{" "}
                                                        <DownOutlined />
                                                    </Button>
                                                </Dropdown>
                                            </Form.Item>
                                        </div>
                                    </div>

                                    <div className="bg-gray-100 p-3 rounded-md border border-gray-200">

                                        <Divider orientation="left" orientationMargin={0}>
                                              {language === "pt" ? "Dados do Cliente" : "Client Data"}
                                        </Divider>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-5">
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Código" : "Code"}
                                                    name="codigo"
                                                >
                                                    <Input placeholder={language === "pt" ? "Digite o código" : "Enter the code"} />
                                                </Form.Item>
                                            </Col>
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Nome" : "Name"}
                                                    name="nome"
                                                    rules={[
                                                        {
                                                            required: true,
                                                            message: language === "pt" ? "Por favor insira o nome!" : "Please enter the name!",
                                                        },
                                                    ]}
                                                >
                                                    <Input placeholder={language === "pt" ? "Digite o nome do cliente" : "Enter the client's name"} />
                                                </Form.Item>
                                            </Col>
                                            <Col>
                                                <Form.Item
                                                    label="NUIT"
                                                    name="nuit"
                                                >
                                                    <Input placeholder={language === "pt" ? "Digite o NUIT" : "Enter the NUIT"} />
                                                </Form.Item>
                                            </Col>
                                        </div>
                                        <Divider orientation="left" orientationMargin={0}>
                                            {language === "pt" ? "Morada" : "Address"}
                                        </Divider>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-5">
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Província" : "Province"}
                                                    name="provincia"
                                                    rules={[
                                                        {
                                                            required: true,
                                                            message: language === "pt" ? "Por favor selecione a província!" : "Please select the province!",
                                                        },
                                                    ]}
                                                >
                                                    <Select  placeholder={language === "pt" ? "Selecione a província" : "Select the province"}>
                                                        {provinciasDeMocambique.map((provincia) => (
                                                            <Option key={provincia} value={provincia}>
                                                                {provincia}
                                                            </Option>
                                                        ))}
                                                    </Select>
                                                </Form.Item>
                                            </Col>
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Distrito/Cidade" : "District/City"}
                                                    name="distrito"
                                                >
                                                    <Input
                                                        placeholder={language === "pt" ? "Digite o distrito ou cidade" : "Enter the district or city"}
                                                        prefix={<EnvironmentOutlined style={{ color: token?.colorPrimary, marginRight: 4 }} />}
                                                    />
                                                </Form.Item>
                                            </Col>

                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Bairro/Av/Rua" : "Neighborhood/Ave/Street"}
                                                    name="bairro"
                                                >
                                                    <Input
                                                        placeholder={language === "pt" ? "Digite o bairro/avenida/rua" : "Enter the neighborhood/avenue/street"}
                                                        prefix={<HomeOutlined style={{ color: token?.colorPrimary, marginRight: 4 }} />}
                                                    />
                                                </Form.Item>
                                            </Col>
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Número" : "Number"}
                                                    name="numero"
                                                >
                                                    <Input
                                                        placeholder={language === "pt" ? "Digite o número" : "Enter the number"}
                                                        prefix={<NumberOutlined style={{ color: token?.colorPrimary, marginRight: 4 }} />}
                                                    />
                                                </Form.Item>
                                            </Col>
                                        </div>

                                        <Divider orientation="left" orientationMargin={0}>
                                            {language === "pt" ? "Contactos" : "Contacts"}
                                        </Divider>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-5">
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Telefone 1" : "Phone 1"}
                                                    name="telefone1"
                                                >
                                                    <Input
                                                        placeholder={language === "pt" ? "Digite o telefone 1" : "Enter phone 1"}
                                                        prefix={<PhoneOutlined style={{ marginRight: 4 }} />}
                                                    />
                                                </Form.Item>
                                            </Col>
                                            <Col>
                                                <Form.Item
                                                    label={language === "pt" ? "Telefone 2" : "Phone 2"}
                                                    name="telefone2"
                                                >
                                                    <Input
                                                        placeholder={language === "pt" ? "Digite o telefone 2 (opcional)" : "Enter phone 2 (optional)"}
                                                        prefix={<PhoneOutlined style={{ marginRight: 4 }} />}
                                                    />
                                                </Form.Item>
                                            </Col>
                                            <Col>
                                                <Form.Item
                                                    label="Email"
                                                    name="email"
                                                    rules={[
                                                        {
                                                            type: "email",
                                                            message: language === "pt" ? "Por favor insira um email válido!" : "Please enter a valid email!",
                                                        },
                                                    ]}
                                                >
                                                    <Input
                                                        placeholder={language === "pt" ? "Digite o email do cliente" : "Enter the client's email"}
                                                        prefix={<MailOutlined style={{ marginRight: 4 }} />}
                                                    />
                                                </Form.Item>
                                            </Col>
                                        </div>

                                        <Divider orientation="left" orientationMargin={0}>
                                            {language === "pt" ? "Formas de Pagamentos" : "Payment Methods"}
                                        </Divider>
                                        <div className="grid grid-cols-3 gap-3">
                                            <Form.Item
                                                label={language === "pt" ? "Tipo de Pagamento" : "Payment Type"}
                                                name="tipo_pagamento"
                                            >
                                                <Select placeholder={language === "pt" ? "Selecione o tipo de pagamento" : "Select the payment type"}>
                                                    <Option value="Pronto pagamento">
                                                        {language === "pt" ? "Pronto pagamento" : "Cash Payment"}
                                                    </Option>
                                                    <Option value="15 dias">15 {language === "pt" ? "dias" : "days"}</Option>
                                                    <Option value="30 dias">30 {language === "pt" ? "dias" : "days"}</Option>
                                                    <Option value="45 dias">45 {language === "pt" ? "dias" : "days"}</Option>
                                                </Select>
                                            </Form.Item>
                                            <Form.Item
                                                label={language === "pt" ? "Forma de Pagamento" : "Payment Method"}
                                                name="forma_pagamento"
                                            >
                                                <Select placeholder={language === "pt" ? "Selecione a forma de pagamento" : "Select the payment method"}>
                                                    <Option value="Numerário">
                                                        {language === "pt" ? "Numerário" : "Cash"}
                                                    </Option>
                                                    <Option value="Cartão">
                                                        {language === "pt" ? "Cartão" : "Card"}
                                                    </Option>
                                                    <Option value="Transferência">
                                                        {language === "pt" ? "Transferência" : "Transfer"}
                                                    </Option>
                                                    <Option value="Depósito">
                                                        {language === "pt" ? "Depósito" : "Deposit"}
                                                    </Option>
                                                </Select>
                                            </Form.Item>
                                            <Form.Item
                                                label={language === "pt" ? "Limite de Crédito" : "Credit Limit"}
                                                name="credito"
                                                rules={[
                                                    {
                                                        required: true,
                                                        message: language === "pt"
                                                            ? 'Por favor, insira o limite de crédito!'
                                                            : 'Please enter the credit limit!',
                                                    },
                                                    {
                                                        pattern: /^\d+(\.\d{1,10})?$/,
                                                        message: language === "pt"
                                                            ? 'Por favor, insira apenas números!'
                                                            : 'Please enter only numbers!',
                                                    },
                                                ]}
                                            >
                                                <InputNumber
                                                    placeholder={language === "pt" ? "Limite de crédito" : "Credit limit"}
                                                    style={{ width: '100%' }}
                                                    defaultValue={1000000}
                                                    min={0}
                                                    step={0.01}
                                                    prefix={<DollarOutlined style={{ marginRight: 4 }} />}
                                                />
                                            </Form.Item>
                                        </div>
                                    </div>
                                </Form>
                                </Spin>
                            </GlobalForm>
                        </Space>

                        <div></div>
                    </div>
                    <div className=" bg-slate-50 rounded-lg p-5">
                        <Space direction="vertical" size="large" className="w-full">
                            {/* Campo de pesquisa */}
                            <Input.Search
                                placeholder={language === "pt" ? "Pesquise por código ou descrição" : "Search by code or description"}
                                allowClear
                                enterButton={language === "pt" ? "Pesquisar" : "Search"}
                                size="large"
                                onSearch={handleSearch}
                                onChange={(e) => handleSearch(e.target.value)}
                            />

                            {/* Tabela */}
                            {loading ? (
                                <Spin tip={language === "pt" ? "Carregando clientes..." : "Loading clients..."} />
                            ) : (
                                <Table
                                    columns={[
                                        {
                                            title: language === "pt" ? "Código" : "Code",
                                            dataIndex: "codigo",
                                            key: "codigo",
                                            render: (text) =>
                                                text.length > 11 ? `${text.slice(0, 11)}...` : text,
                                        },
                                        {
                                            title: language === "pt" ? "Nome" : "Name",
                                            dataIndex: "nome",
                                            key: "nome",
                                            render: (text) =>
                                                text.length > 11 ? `${text.slice(0, 11)}...` : text,
                                        },
                                    ]}
                                    dataSource={clients}
                                    rowKey="id"
                                    pagination={{
                                        pageSize: 5,
                                        showSizeChanger: false,
                                        showQuickJumper: true,
                                    }}
                                    onRow={(record:any) => ({
                                        onClick: () => {
                                            handleEdit(record);
                                            setSelectedCliente(record);
                                        },
                                    })}
                                />
                            )}
                        </Space>
                    </div>
                </GlobalForm>
            </div>
        </ErpLayout>
    );
}