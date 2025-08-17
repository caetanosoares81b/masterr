"use client";

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Row, Col, Card, message, Spin, Table, Space, Divider, Menu, Dropdown } from 'antd';
import { jwtDecode } from 'jwt-decode';
import { GlobalForm } from '@/components/formBg';
import { useLanguage } from "@/app/context/LanguageContext";
import { BankOutlined, CloseOutlined, DeleteOutlined, DownOutlined, EditOutlined, FilePdfFilled, PlusOutlined, PrinterOutlined, SaveOutlined } from "@ant-design/icons";
import ErpLayout from '@/components/admin/erpl4tout';
import { printClientData, printFormData } from './components/print';
import { decode } from 'jsonwebtoken';
import { Empresa } from '@/components/types/companyType';
import PermissionValidator from '@/components/validator';
import { useLogin } from "@/app/context/AuthContext";
import { theme } from 'antd';

const { Option } = Select;
const provinciasDeMocambique = [
  'Cabo Delgado', 'Gaza', 'Inhambane', 'Manica', 'Maputo', 'Maputo Cidade',
  'Nampula', 'Niassa', 'Sofala', 'Tete', 'Zambézia'
];

interface ClientFormValues {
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
}

interface ClientData {
  id: string;
  key: number;
  codigo: string;
  nome: string;
  provincia: string;
  distrito?: string;
  bairro?: string;
  numero?: string;
  nuit?: string;
  telefone1: string;
  telefone2?: string;
  email: string;
  tipo_pagamento: string;
  forma_pagamento: string;
  user_id: number;
  created_at?: string;
  updated_at?: string | null;
}

interface DecodedToken {
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    colaboradores?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean;
}

const Colaboradores: React.FC = () => {
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<any>(null);
  const [nextCode, setNextCode] = useState<string>('');
  const [clients, setClients] = useState<ClientData[]>([]);
  const [fetching, setFetching] = useState<boolean>(true);
  const [companyId, setCompanyId] = useState<any>();
  const [Colaboradores, setColaboradores] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState(Colaboradores);
  const [editingCliente, setEditingCliente] = useState<any | null>(null);
  const [SelectedColaboradores, setSelectedColaboradores] = useState<ClientData | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [printData, setPrintData] = useState<ClientData>();
  const [user, setUser] = useState<string | null>(null);
  const [company, setCompany] = useState<Empresa>();
  const { language } = useLanguage();
  const { token: themeToken } = theme.useToken();
  const backgroundColor = themeToken.colorBgContainer;
  const [logo, setLogo] = useState<string | null>(null);
  const { token: authToken, logout, isAuthenticated } = useLogin();

  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);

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
            return;
        }

        if (decodedUser.permissions?.colaboradores) {
            const { create, edit, view } = decodedUser.permissions.colaboradores;

            // Ensure true is never changed to false
            setPermissionCreate((prev) => prev || !!create);
            setPermissionEdit((prev) => prev || !!edit);
            setPermissionView((prev) => prev || !!view);

            setUser(decodedUser.nome);
            setUserId(decodedUser.id);
            setCompanyId(decodedUser.empresa_id);
            setPrintData(decodedUser.empresa);
        }
    } catch (error) {
        console.error("Erro ao decodificar o token:", error);
    }
}, [authToken]);

  const loadColaboradores = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("user");
      if (!token) {
        message.error(language === "pt" ? "Sessão expirada" : "Session expired");
        return;
      }

      const response = await fetch(`${URL_BASE}/colaboradores/${companyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(language === "pt" ? "Erro ao carregar dados" : "Error loading data");
      }

      const data = await response.json();
      if (!data || !data.data) {
        throw new Error(language === "pt" ? "Dados inválidos" : "Invalid data");
      }

      const sortedData = data.data.sort((a: any, b: any) => b.id - a.id);
      setColaboradores(sortedData);
      setFilteredData(sortedData);
    } catch (error: any) {
      console.error("Erro:", error);
      message.error(error.message || (language === "pt" ? "Erro ao carregar dados" : "Error loading data"));
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    if (!companyId) return;

    try {
      setFetching(true);
      const token = localStorage.getItem("user");
      if (!token) {
        message.error(language === "pt" ? "Sessão expirada" : "Session expired");
        return;
      }

      const response = await fetch(`${URL_BASE}/colaboradores/${companyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(language === "pt" ? "Erro ao buscar dados" : "Error fetching data");
      }

      const data = await response.json();
      if (!data || !data.data) {
        throw new Error(language === "pt" ? "Dados inválidos" : "Invalid data");
      }

      const mappedClients: ClientData[] = data.data.map((client: any) => ({
        key: client.id || '',
        id: client.id || '',
        codigo: client.codigo || '',
        nome: client.nome || '',
        provincia: client.provincia || '',
        distrito: client.distrito || '',
        bairro: client.bairro || '',
        numero: client.numero || '',
        nuit: client.nuit || '',
        telefone1: client.telefone1 || '',
        telefone2: client.telefone2 || '',
        email: client.email || '',
        tipo_pagamento: client.tipo_pagamento || '',
        forma_pagamento: client.forma_pagamento || '',
        user_id: client.user_id || '',
        created_at: client.created_at || '',
        updated_at: client.updated_at || null,
      }));

      setClients(mappedClients);
    } catch (error: any) {
      console.error('Erro:', error);
      message.error(error.message || (language === "pt" ? "Erro ao carregar dados" : "Error loading data"));
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (companyId) fetchClients();
    loadColaboradores();
  }, [companyId]);

  const fetchNextCode = async () => {
    try {
      const response = await fetch(`${URL_BASE}/next-codigo`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('user') || ''}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setNextCode(data.nextCode);
        form.setFieldsValue({ codigo: data.nextCode });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao obter o próximo código de Colaboradores.');
      }
    } catch (error: any) {
      console.error('Erro:', error);
    }
  };

  const onFinish = async (values: ClientFormValues) => {
    setLoading(true);
    try {
      if (!companyId) {
        setLoading(false);
        return;
      }
      const token = localStorage.getItem('user');
      if (!token) {
        setLoading(false);
        return;
      }
      const clientData = { ...values, user_id: userId, codigo: nextCode, empresa_id: companyId };
      let response;
      if (editingCliente) {
        response = await fetch(`${URL_BASE}/colaboradores/${editingCliente.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(clientData),
        });
      } else {
        response = await fetch(`${URL_BASE}/colaboradores`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(clientData),
        });
      }
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao cadastrar Colaboradores');
      }
      loadColaboradores();
      message.success('Colaboradores cadastrado com sucesso!');
      form.resetFields();
      fetchNextCode();
    } catch (error) {
      message.error(`Erro ao cadastrar Colaboradores: ${error || 'Tente novamente.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    form.submit();
  };

  const deleteCliente = async (codigo: string) => {
    console.log(codigo);
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/colaboradores/${codigo}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao excluir o colaborador");
      message.success("Cliente excluído com sucesso!");
      loadColaboradores();
    } catch (error) {
      console.error("Erro ao excluir o colaborador:", error);
      message.error("Erro ao excluir o colaborador.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    console.log('Imprimir');
  };

  const handleNovo = () => {
    console.log('Novo');
  };

  useEffect(() => {
    if (companyId) {
      fetchNextCode();
    }
  }, [companyId]);

  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if (value) {
      setFilteredData(
        Colaboradores.filter(
          ({ codigo, nome }) =>
            codigo.toLowerCase().includes(lowerCaseValue) ||
            nome.toLowerCase().includes(lowerCaseValue)
        )
      );
    } else {
      setFilteredData(Colaboradores);
    }
  };

  const editCliente = (record: any) => {
    setEditingCliente(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const codigo_Cliente = SelectedColaboradores?.id || "";
  const handleMenuClick = ({ key }: any) => {
    if (key === "printCurrent") {
      if (!SelectedColaboradores) {
        message.warning(language === "pt" ? "Selecione um item" : "Select an item");
        return;
      }
      printFormData(SelectedColaboradores, company, user);
    } else if (key === "printAll") {
      printClientData(Colaboradores, company, user);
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

  return (
    <ErpLayout>
      
      <GlobalForm>
        <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
          {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
            <div className="flex  gap-5">
              <Card>
                <div className='w-full flex justify-start gap-5'>
                  <Button
                    type="primary" icon={<FilePdfFilled />}
                    onClick={() => {
                      form.resetFields();
                      setEditingCliente(null);
                      setShowUpdateButton(false);
                      setSelectedColaboradores(null);
                    }}
                    style={{ borderRadius: '6px', backgroundColor: themeToken?.colorPrimary, borderColor: themeToken?.colorPrimary }}
                    disabled={disableNew}
                  >
                    {language === "pt" ? "Novo" : "New"}
                  </Button>

                  <Button
                    type="primary" icon={<SaveOutlined />}
                    onClick={handleSave}
                    style={{ borderRadius: '6px', backgroundColor: themeToken?.colorPrimary, borderColor: themeToken?.colorPrimary }}
                    disabled={disableSave}
                  >
                    {language === "pt" ? editingCliente ? "Atualizar" : "Salvar" : editingCliente ? "Update" : "Save"}
                  </Button>

                  <Button
                    type="primary" icon={<CloseOutlined />}
                    onClick={() => deleteCliente(codigo_Cliente)}
                    style={{ borderRadius: '6px', backgroundColor: themeToken?.colorPrimary, borderColor: themeToken?.colorPrimary }}
                    disabled={disableCancel}
                  >
                    {language === "pt" ? "Anular" : "Cancel"}
                  </Button>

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
                      <PrinterOutlined /> <div className=" hidden md:block">{language === "pt" ? "Imprimir" : "Print"}</div> <DownOutlined />
                    </Button>
                  </Dropdown>
                </div>
                <Divider />
                <Spin spinning={loading} tip={language === "pt" ? "Carregando Colaboradores..." : "Loading Collaborators..."}>
                  <Form
                    form={form}
                    name="Colaboradores_form"
                    onFinish={onFinish}
                    layout="vertical"
                    requiredMark={false}
                  >
                    <Divider orientation="left" orientationMargin={0}>
                      {language === "pt" ? "Dados Pessoais" : "Personal Data"}
                    </Divider>
                    <div className=' grid grid-cols-3 gap-3'>
                      <Form.Item
                        label={language === "pt" ? "Nome" : "Name"}
                        name="nome"
                        rules={[{ required: true, message: language === "pt" ? 'Por favor insira o nome!' : 'Please enter the name!' }]}
                      >
                        <Input placeholder={language === "pt" ? "Digite o nome completo" : "Enter full name"} />
                      </Form.Item>

                      <Form.Item
                        label={language === "pt" ? "Gênero" : "Gender"}
                        name="genero"
                        rules={[{ required: true, message: language === "pt" ? 'Por favor selecione o gênero!' : 'Please select the gênero!' }]}
                      >
                        <Select placeholder={language === "pt" ? "Selecione o gênero" : "Select the gender"}>
                          <Option value="masculino">{language === "pt" ? "Masculino" : "Male"}</Option>
                          <Option value="feminino">{language === "pt" ? "Feminino" : "Female"}</Option>
                          <Option value="outro">{language === "pt" ? "Outro" : "Other"}</Option>
                        </Select>
                      </Form.Item>

                      <Form.Item label="NUIT" name="nuit">
                        <Input placeholder={language === "pt" ? "Digite o NUIT" : "Enter NUIT"} />
                      </Form.Item>
                    </div>

                    <Row gutter={16}>
                      <Col span={6}></Col>
                    </Row>

                    <Divider orientation="left" orientationMargin={0}>
                      {language === "pt" ? "Morada" : "Address"}
                    </Divider>
                    <Row gutter={16}>
                      <Col span={6}>
                        <Form.Item
                          label={language === "pt" ? "Província" : "Province"}
                          name="provincia"
                          rules={[{ required: true, message: language === "pt" ? 'Por favor selecione a província!' : 'Please select the province!' }]}
                        >
                          <Select placeholder={language === "pt" ? "Selecione a província" : "Select province"}>
                            {provinciasDeMocambique.map((provincia) => (
                              <Option key={provincia} value={provincia}>
                                {provincia}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label={language === "pt" ? "Distrito/Cidade" : "District/City"} name="distrito">
                          <Input placeholder={language === "pt" ? "Digite o distrito ou cidade" : "Enter the district or city"} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label={language === "pt" ? "Bairro/Av/Rua" : "Neighborhood/Ave/Street"} name="bairro">
                          <Input placeholder={language === "pt" ? "Digite o bairro/avenida/rua" : "Enter the neighborhood/avenue/street"} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label={language === "pt" ? "Número" : "Number"} name="numero">
                          <Input placeholder={language === "pt" ? "Número" : "Number"} />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Divider orientation="left" orientationMargin={0}>
                      {language === "pt" ? "Contactos" : "Contacts"}
                    </Divider>
                    <Row gutter={16}>
                      <Col span={6}>
                        <Form.Item
                          label={language === "pt" ? "Telefone 1" : "Phone 1"}
                          name="telefone1"
                          rules={[{ required: true, message: language === "pt" ? 'Por favor insira o telefone 1!' : 'Please enter phone 1!' }]}
                        >
                          <Input placeholder={language === "pt" ? "Digite o telefone 1" : "Enter phone 1"} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label={language === "pt" ? "Telefone 2" : "Phone 2"} name="telefone2">
                          <Input placeholder={language === "pt" ? "Digite o telefone 2 (opcional)" : "Enter phone 2 (optional)"} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item
                          label="Email"
                          name="email"
                          rules={[{ type: 'email', message: language === "pt" ? 'Por favor insira um email válido!' : 'Please enter a valid email!' }]}
                        >
                          <Input placeholder={language === "pt" ? "Digite o email do colaborador" : "Enter collaborator's email"} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Form>
                </Spin>
              </Card>
              <div className=" bg-slate-50 rounded-lg p-5">
                <Space direction="vertical" size="large" className="w-full">
                  <Input.Search
                    placeholder={language === "pt" ? "Pesquise por código ou descrição" : "Search by code or description"}
                    allowClear
                    enterButton={language === "pt" ? "Pesquisar" : "Search"}
                    size="large"
                    onSearch={handleSearch}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                  {loading ? (
                    <Spin tip={language === "pt" ? "Carregando colaboradores..." : "Loading collaborators..."} />
                  ) : (
                    <Table
                      columns={[
                        {
                          title: language === "pt" ? "Nome" : "Name",
                          dataIndex: "nome",
                          key: "nome",
                          render: (text) =>
                            text.length > 11 ? `${text.slice(0, 11)}...` : text,
                        },
                        {
                          title: "Email",
                          dataIndex: "email",
                          key: "email",
                          render: (text) =>
                            text.length > 11 ? `${text.slice(0, 11)}...` : text,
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
                          editCliente(record);
                          setShowUpdateButton(true);
                          setSelectedColaboradores(record);
                        },
                      })}
                    />
                  )}
                </Space>
              </div>
            </div>
          )}
        </PermissionValidator>
      </GlobalForm>
    </ErpLayout>
  );
};

export default Colaboradores;