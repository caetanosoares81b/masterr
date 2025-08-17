/** @format */

"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
  BankOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  FilePdfFilled,
  MailOutlined,
  PhoneOutlined,
  PrinterOutlined,
  SaveOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Button,
  Form,
  Typography,
  Space,
  message,
  Tabs,
  Table,
  Modal,
  Input,
  Popconfirm,
  Spin,
  Row,
  Col,
  Select,
  Divider,
  Collapse,
  Menu,
  Dropdown,
} from "antd";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";

import { printFormData, printFornecedorData } from "./components/print";
import { decode } from "jsonwebtoken";
import { Fornecedor } from "@/app/types";
import { useLanguage } from "@/app/context/LanguageContext";
import { useLogin } from "@/app/context/AuthContext";
import { theme } from 'antd';
import PermissionValidator from "@/components/validator";
const { Option } = Select;
interface DecodedToken {
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    fornecedores?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean;
}

interface FornecedorFormValues {
  id:string
  codigo: string;
  nome: string;
  nuit: string;
  pais?: string;
  provincia?: string;
  distrito?: string;
  bairro?: string;
  numero?: string;
  complemento?: string;
  telefone1?: string;
  telefone2?: string;
  email?: string;
  nome_banco?: string;
  numero_conta?: string;
  nib?: string;
  niub?: string;
  tipo_pagamento?: string;
  forma_pagamento?: string;
}
export default function Fornecedores() {

  const [form] = Form.useForm();
  const [fornecedores, setfornecedores] = useState<any[]>([]);
  const [editingFornecedor, setEditingFornecedor] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [company, setCompany] = useState<Empresa | null>(null);
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedFornecedor, setSelectedFornecedor] = useState<FornecedorFormValues | null>();
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
    const { language } = useLanguage();
    const { token } = theme.useToken();
    const backgroundColor = token.colorBgContainer;
  const [filteredData, setFilteredData] = useState(fornecedores);
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);
  const { token: themeToken } = theme.useToken();
  const [logo, setLogo] = useState<string | null>(null);
  const { token: authToken, logout, isAuthenticated } = useLogin();

  useEffect(() => {
    if (!authToken) return;

    try {
      const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
      console.log(decodedUser);

      const companyData = localStorage.getItem("companyData");
      const storedLogo = localStorage.getItem("logoImage");

      if (storedLogo) {
        setLogo(storedLogo);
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
        setCompany(companyDataJson);
        return;
      }

      if (decodedUser.permissions?.fornecedores) {
        const { create, edit, view } = decodedUser.permissions.fornecedores;

        // Ensure true is never changed to false
        setPermissionCreate((prev) => prev || !!create);
        setPermissionEdit((prev) => prev || !!edit);
        setPermissionView((prev) => prev || !!view);

        setUser(decodedUser.nome);
        setUserId(decodedUser.id);
        setCompanyId(decodedUser.empresa_id);
        setPrintData(decodedUser.empresa);
        setCompany(decodedUser.empresa);
      }
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
    }
  }, [authToken]);

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.permissions && decodedUser.permissions.fornecedores) {
          const { create, edit, view } = decodedUser.permissions.fornecedores;
          setPermissionCreate(!!create);
          setPermissionEdit(!!edit);
          setPermissionView(!!view);
        }
        if (decodedUser) {
          setUser(decodedUser.nome);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.plano) {
          console.log(decodedUser);
          setUser(decodedUser.nome);
          setUserId(decodedUser.id);
          setCompanyId(decodedUser.empresa_id);
          setPrintData(decodedUser.empresa);
          console.log(decodedUser.empresa.id);
          return;
        }
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          console.log("dados", companyDataJson);
          console.log(companyDataJson);
          setUserId(null);
          setUser("admin");
          setCompanyId(companyDataJson.id);
          setPrintData(companyDataJson);
          return;
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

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

  // Função para manipular a pesquisa
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if(value){   setFilteredData(
      fornecedores.filter(
        ({ codigo, nome}) =>
          codigo.toLowerCase().includes(lowerCaseValue) ||
          nome.toLowerCase().includes(lowerCaseValue)
      )
    );}else{
      setFilteredData([])
    }
 
  };



useEffect(() => {
      const token = localStorage.getItem("user");
       const companyData = localStorage.getItem("companyData");
      if (token ) {
        try {
          const decodedUser: DecodedToken = decode(token) as DecodedToken;
          if (decodedUser.plano) {

  console.log(decodedUser)
            setUser(decodedUser.nome);
        setUserId(decodedUser.id);
        setCompanyId(decodedUser.empresa_id);
   
        setPrintData(decodedUser.empresa)

            console.log(decodedUser.empresa.id)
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
            return;
          }
          
        } catch (error) {
          console.error("Erro ao decodificar o token:", error);
        }
      }
  
  
    }, []);
  // Função para carregar os armazéns do backend com base no userId
  const loadfornecedores = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/fornecedores/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
       if (!response.ok) throw new Error(language === "pt" ? "Erro ao carregar os fornecedores" : "Error loading suppliers");
      const data = await response.json();
      
      const sortedData = data.sort((a:any, b:any) => b.id - a.id); // Ordenação decrescente por 'id'

      // Atualizando os estados com os dados ordenados
      setfornecedores(data);
      setFilteredData(sortedData); // Inicializa o estado filtrado com todos os dados
    } catch (error) {
      console.error(language === "pt" ? "Erro ao carregar os fornecedores:" : "Error loading suppliers:", error);
      message.error(language === "pt" ? "Erro ao carregar os fornecedores." : "Error loading suppliers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadfornecedores();
  }, [companyId,language]);

  const onFinish = async (values: any) => {
    console.log("id " + companyId);

    const FornecedorData = { ...values, user_id: userId, empresa_id: companyId };
    setLoading(true);
    try {
      const response = editingFornecedor
        ? await fetch(`${URL_BASE}/fornecedores/${editingFornecedor.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(FornecedorData),
          })
        : await fetch(`${URL_BASE}/fornecedores`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(FornecedorData),
          });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 400) {
          // Handle validation errors or duplicate code errors
          message.error(responseData.error?.message || responseData.error);
          return;
        }
        throw new Error(responseData.message || (language === "pt" ? "Erro ao salvar o fornecedor" : "Error saving supplier"));
      }

      message.success(
        editingFornecedor
          ? language === "pt" ? "Fornecedor atualizado com sucesso!" : "Supplier updated successfully!"
          : language === "pt" ? "Fornecedor cadastrado com sucesso!" : "Supplier registered successfully!"
      );
      setEditingFornecedor(null);
      setIsModalVisible(false);
      form.resetFields();
      loadfornecedores();
    } catch (error: any) {
      console.error(language === "pt" ? "Erro ao salvar o fornecedor:" : "Error saving supplier:", error.message);
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };
  const codigo_Fornecedor = selectedFornecedor?.id || "";
  // Função para excluir o fornecedor
  const deleteFornecedor = async (codigo: string) => {
    console.log(codigo)
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/fornecedores/${codigo}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao excluir o fornecedor" : "Error deleting supplier");
      message.success(language === "pt" ? "fornecedor excluído com sucesso!" : "Supplier deleted successfully!");
      loadfornecedores();
    } catch (error) {
         console.error(language === "pt" ? "Erro ao excluir o fornecedor:" : "Error deleting supplier:", error);
        message.error(language === "pt" ? "Erro ao excluir o fornecedor." : "Error deleting supplier.");
    } finally {
      setLoading(false);
    }
  };
  const checkCodigoExists = (codigo: string) => {
    return fornecedores.some((Fornecedor) => Fornecedor.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };
  const editFornecedor = (record: any) => {
    setEditingFornecedor(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const columns = [
    {
      title: language === "pt" ? "Código" : "Code",
      dataIndex: "codigo",
      key: "codigo",
      render: (text: string) =>
        text.length > 11 ? `${text.slice(0, 11)}...` : text, // Trunca se exceder 11 caracteres
    },
    {
      title: language === "pt" ? "Fornecedor" : "Supplier",
      dataIndex: "nome",
      key: "nome",
      render: (text: string) =>
        text.length > 11 ? `${text.slice(0, 11)}...` : text, // Trunca se exceder 11 caracteres
    },
  ];

  const handleMenuClick = ({ key }:any) => {
    if (key === "printCurrent") {
      if(!selectedFornecedor){
        message.warning(language === "pt" ? "Selecione um item" : "Select an item");
        return;
      }
      printFormData(selectedFornecedor, printData, user);
    } else if (key === "printAll") {
     console.log(fornecedores)
     printFornecedorData(fornecedores,printData,user); // Você pode criar ou chamar uma função para imprimir todos os itens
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
    </Menu>)

  return (
    <ErpLayout>
      <div className="flex justify-center items-center ">
        <GlobalForm style={{backgroundColor:backgroundColor}}>
          <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
            {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
              <div className="w-full bg-gray-50 rounded-lg p-5"  style={{backgroundColor:backgroundColor}}>
                <Space direction="vertical" size="large" className="w-full">
                  <GlobalForm>
                  <Spin spinning={loading} tip={language === "pt" ? "Carregando " : "Loading "}>
                    <Form
                      form={form}
                      name="fornecedores_form"
                      layout="vertical"
                      onFinish={onFinish}
                      className="flex flex-col gap-5"
                    >

                      <div className=" p-5">
                        <div className="w-full flex justify-start gap-5">
                          <Form.Item>
                            <Button
                              type="primary"
                              icon={<FilePdfFilled />}
                                 style={{
                                    borderRadius: "6px",
                                     backgroundColor: themeToken?.colorPrimary,
                                      borderColor: themeToken?.colorPrimary,
                                }}
                              onClick={() => {
                                form.resetFields(); // Limpa os campos do formulário
                                setEditingFornecedor(null); // Limpa o fornecedor em edição
                                setShowUpdateButton(false); // Oculta o botão "Atualizar" e exibe "Salvar"
                                setSelectedFornecedor(null)
                              }}
                              disabled={disableNew}
                            >
                               <div className=" hidden md:block">
                                    {language === "pt" ? "Novo" : "New"}
                                </div>
                            </Button>
                          </Form.Item>

                          {!showUpdateButton ? (
                            <Form.Item>
                              <Button
                                type="primary"
                                icon={<SaveOutlined />}
                                htmlType="submit"
                                  style={{
                                      borderRadius: "6px",
                                       backgroundColor: themeToken?.colorPrimary,
                                      borderColor: themeToken?.colorPrimary,
                                  }}
                                  disabled={disableSave}
                              >
                                 <div className=" hidden md:block">
                                     {language === "pt" ? "Guardar" : "Save"}
                                    </div>
                              </Button>
                            </Form.Item>
                          ) : (
                            <Form.Item>
                              <Button
                                type="primary"
                                icon={<EditOutlined />}
                                htmlType="submit"
                                style={{
                                    borderRadius: "6px",
                                     backgroundColor: themeToken?.colorPrimary,
                                      borderColor: themeToken?.colorPrimary,
                                }}
                                disabled={disableUpdate}
                              >
                                <div className=" hidden md:block">
                                    {language === "pt" ? "Atualizar" : "Update"}
                                    </div>
                              </Button>
                            </Form.Item>
                          )}

                          <Form.Item>
                            <Button
                              type="primary"
                               icon={<CloseOutlined />}
                              onClick={() => deleteFornecedor(codigo_Fornecedor)}
                               style={{
                                    borderRadius: "6px",
                                  backgroundColor: themeToken?.colorPrimary,
                                     borderColor: themeToken?.colorPrimary,
                               }}
                               disabled={disableCancel}
                            >
                              <div className=" hidden md:block">
                               {language === "pt" ? "Anular" : "Cancel"}
                                  </div>
                            </Button>
                          </Form.Item>
                          <Form.Item>
                            <Dropdown overlay={menu} trigger={["click"]}>
                              <Button
                                type="primary"
                                 style={{
                                      borderRadius: "6px",
                                    backgroundColor: themeToken?.colorPrimary,
                                     borderColor: themeToken?.colorPrimary,
                                }}
                                disabled={disablePrint}
                              >
                                <PrinterOutlined /> <div className=" hidden md:block">
                                 {language === "pt" ? "Imprimir" : "Print"}
                                                      </div> <DownOutlined />
                              </Button>
                            </Dropdown>
                          </Form.Item>
                        </div>
                      </div>

                      <Collapse
                         expandIcon={({ isActive }) => <DownOutlined style={{ color: '' }} rotate={isActive ? 180 : 0} />}
                         style={{ marginBottom: '24px' }}
                            
                        >
                            {/* Informações Básicas */}
                            <div className=' p-5'>
                            <Divider orientation='left'  orientationMargin={0} >{language === "pt" ? "Dados do Fornecedor" : "Supplier Data"}</Divider>
                                <Row gutter={16}>
                                    <Col xs={24} sm={12} md={8}>
                                        <Form.Item
                                             label={language === "pt" ? "Código" : "Code"}
                                            name="codigo"
                                            rules={[{ required: true, message: language === "pt" ? 'Código é obrigatório!' : 'Code is required!' }]}
                                        >
                                           <Input  />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={8}>
                                        <Form.Item
                                            label={language === "pt" ? "Nome" : "Name"}
                                            name="nome"
                                            rules={[{ required: true, message: language === "pt" ? 'Por favor insira o nome!' : 'Please enter the name!' }]}
                                        >
                                            <Input placeholder={language === "pt" ? "Digite o nome do fornecedor" : "Enter the supplier's name"} prefix={<UserOutlined />} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={8}>
                                        <Form.Item
                                            label="NUIT"
                                            name="nuit"
                                            rules={[{ required: true, message: language === "pt" ? 'Por favor insira o NUIT!' : 'Please enter the NUIT!' }]}
                                        >
                                            <Input placeholder={language === "pt" ? "Digite o NUIT" : "Enter the NUIT"} prefix={<UserOutlined />} />
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </div>

                            {/* Morada */}
                            <div className=' p-5' >
                                <Divider orientation='left' orientationMargin={0} >{language === "pt" ? "Morada" : "Address"}</Divider>
                                <Row gutter={16}>
                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "País" : "Country"} name="pais">
                                            <Select placeholder={language === "pt" ? "Selecione o país" : "Select the country"} style={{ width: '100%' }}>
                                                <Option value="Moçambique">Moçambique</Option>
                                                <Option value="Brasil">Brasil</Option>
                                                <Option value="Portugal">Portugal</Option>
                                                {/* Adicione outros países conforme necessário */}
                                            </Select>
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "Província" : "Province"} name="provincia">
                                            <Input placeholder={language === "pt" ? "Digite a província" : "Enter the province"} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "Distrito/Cidade" : "District/City"} name="distrito">
                                            <Input placeholder={language === "pt" ? "Digite o distrito ou cidade" : "Enter the district or city"}/>
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "Bairro/Av/Rua" : "Neighborhood/Ave/Street"} name="bairro">
                                            <Input placeholder={language === "pt" ? "Digite o bairro/avenida/rua" : "Enter the neighborhood/avenue/street"} />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <Row gutter={16}>
                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "Número" : "Number"} name="numero">
                                            <Input placeholder={language === "pt" ? "Número" : "Number"} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "Complemento" : "Complement"} name="complemento">
                                            <Input placeholder={language === "pt" ? "Digite o complemento (opcional)" : "Enter the complement (optional)"} />
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </div>

                            {/* Contacto */}
                            <div className=' p-5'>
                                <Divider orientation='left' orientationMargin={0}>
                                 {language === "pt" ? "Contacto" : "Contact"}
                                    </Divider>
                                <div className=" grid grid-cols-3 gap-5">
                                    
                                        <Form.Item label={language === "pt" ? "Telefone 1" : "Phone 1"}  name="telefone1">
                                            <Input placeholder={language === "pt" ? "Digite o telefone 1" : "Enter phone 1"} prefix={<PhoneOutlined />} />
                                        </Form.Item>
                                    

                                        <Form.Item label={language === "pt" ? "Telefone 2" : "Phone 2"} name="telefone2">
                                            <Input placeholder={language === "pt" ? "Digite o telefone 2 (opcional)" : "Enter phone 2 (optional)"} prefix={<PhoneOutlined />} />
                                        </Form.Item>
                                   

                                        <Form.Item
                                            label="Email"
                                            name="email"
                                            rules={[{ type: 'email', message: language === "pt" ? 'Por favor insira um email válido!' : 'Please enter a valid email!' }]}
                                        >
                                            <Input placeholder={language === "pt" ? "Digite o email do fornecedor" : "Enter the supplier's email"} prefix={<MailOutlined />} />
                                        </Form.Item>
                                   
                                </div>
                            </div>

                            {/* Dados Bancários */}
                            <div className=' p-5'>
                                <Divider orientation='left' orientationMargin={0}>
                                    {language === "pt" ? "Dados Bancários" : "Bank Data"}
                                    </Divider>
                                <Row gutter={16}>
                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "Banco" : "Bank"} name="nome_banco">
                                            <Input placeholder={language === "pt" ? "Digite o nome do banco" : "Enter the bank name"} prefix={<BankOutlined />} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label={language === "pt" ? "N/Conta" : "Account"} name="numero_conta">
                                            <Input placeholder={language === "pt" ? "Digite o número de conta" : "Enter the account number"} prefix={<BankOutlined />} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label="NIB" name="nib">
                                            <Input placeholder={language === "pt" ? "Digite o NIB" : "Enter the NIB"} prefix={<BankOutlined />} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12} md={6}>
                                        <Form.Item label="NIUB" name="niub">
                                            <Input placeholder={language === "pt" ? "Digite o NIUB" : "Enter the NIUB"} prefix={<BankOutlined />} />
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </div>

                            {/* Pagamento */}
                            <div className=' p-5'>
                                <Divider orientation='left' orientationMargin={0} >{language === "pt" ? "Pagamento" : "Payment"}</Divider>
                                <div className=" grid grid-cols-2 gap-5">
                                   
                                        <Form.Item label={language === "pt" ? "Tipo de Pagamento" : "Payment Type"} name="tipo_pagamento">
                                            <Select placeholder={language === "pt" ? "Selecione o tipo de pagamento" : "Select the payment type"} style={{ width: '100%' }}>
                                                <Option value="Pronto pagamento">{language === "pt" ? "Pronto pagamento" : "Cash Payment"}</Option>
                                                <Option value="Parcelado">{language === "pt" ? "Parcelado" : "Installment"}</Option>
                                            </Select>
                                        </Form.Item>
                                

                        
                                        <Form.Item label={language === "pt" ? "Forma de Pagamento" : "Payment Method"}  name="forma_pagamento">
                                            <Select placeholder={language === "pt" ? "Selecione a forma de pagamento" : "Select the payment method"} style={{ width: '100%' }}>
                                                <Option value="Numerário">{language === "pt" ? "Numerário" : "Cash"}</Option>
                                                <Option value="Transferência">{language === "pt" ? "Transferência" : "Transfer"}</Option>
                                                {/* Adicione outras formas conforme necessário */}
                                            </Select>
                                        </Form.Item>
                                  
                                </div>
                            </div>
                        </Collapse>
                    </Form> 
                    </Spin>
                  </GlobalForm>
                </Space>

                <div></div>
              </div>
            )}
          </PermissionValidator>
          <div className=" bg-slate-50 rounded-lg p-5">
            <Space direction="vertical" size="large" className="w-full">
              {/* Campo de pesquisa */}
              <Input.Search
                placeholder={language === "pt" ? "Pesquise por código ou descrição" : "Search by code or description"}
                allowClear
                enterButton={language === "pt" ? "Pesquisar" : "Search"}
                size="large"
                onSearch={handleSearch}
                onChange={(e) => handleSearch(e.target.value)} // Filtra enquanto o usuário digita
              />

              {/* Tabela */}
              {loading ? (
                <Spin tip={language === "pt" ? "Carregando fornecedores..." : "Loading suppliers..."} />
              ) : (
                <Table
                     columns={[
                        {
                            title: language === "pt" ? "Código" : "Code",
                            dataIndex: "codigo",
                            key: "codigo",
                            render: (text: string) =>
                                text.length > 11 ? `${text.slice(0, 11)}...` : text, // Trunca se exceder 11 caracteres
                        },
                        {
                            title: language === "pt" ? "Fornecedor" : "Supplier",
                            dataIndex: "nome",
                            key: "nome",
                            render: (text: string) =>
                                text.length > 11 ? `${text.slice(0, 11)}...` : text, // Trunca se exceder 11 caracteres
                        },
                    ]}
                  dataSource={filteredData}
                  
                  rowKey="id"
                  pagination={{
                    pageSize: 5,
                    showSizeChanger: false,
                    showQuickJumper: true,
                  }}
                  onRow={(record) => ({
                    onClick: () => {
                      editFornecedor(record);
                      setShowUpdateButton(true);
                      setSelectedFornecedor(record);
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