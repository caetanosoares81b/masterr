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
  Menu,
  Dropdown,
  theme
} from "antd";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { printFamilyData, printFormData } from "./components/print";
import { decode } from "jsonwebtoken";
import { useLanguage } from "@/app/context/LanguageContext";
import PermissionValidator from "@/components/validator";
import { useLogin } from "@/app/context/AuthContext";

// 1. Update the DecodedToken interface
interface DecodedToken {
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    familias?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean;
}
interface Familia{
  id:string,
  descricao:string,
}
const provinciasMoçambique = [
  "Maputo",
  "Gaza",
  "Inhambane",
  "Sofala",
  "Manica",
  "Tete",
  "Zambézia",
  "Nampula",
  "Niassa",
  "Cabo Delgado",
  "Cidade de Maputo",
];

export default function Familias() {
  const { Title } = Typography;
  const [form] = Form.useForm();
  const [Familias, setFamilias] = useState<any[]>([]);
  const [editingFamilias, setEditingFamilias] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedFamilias, setSelectedFamilias] = useState<Familia | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
  const [filteredData, setFilteredData] = useState(Familias);
  const { language } = useLanguage();
  const { token: themeToken } = theme.useToken();
    const backgroundColor = themeToken.colorBgContainer;
    const[logo, setLogo] = useState<string | null>(null);
 const { token: authToken, logout, isAuthenticated } = useLogin();
  // 1) Adicione os estados para permissões:
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);

  useEffect(() => {
    if (!authToken) return; // Se não houver token, não faz nada
    
  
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
        return; // Impede modificações posteriores
      }
  
      if (decodedUser.permissions?.familias) {
        const { create, edit, view } = decodedUser.permissions.familias;
  
        // Garante que true nunca seja alterado para false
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
  }, [authToken]); // Executa novamente se o token mudar
  
  // Função para manipular a pesquisa
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if (value) {
      setFilteredData(
        Familias.filter(
          ({ codigo, familia }) =>
            codigo.toLowerCase().includes(lowerCaseValue) ||
            familia.toLowerCase().includes(lowerCaseValue)
        )
      );
    } else {
      setFilteredData([]);
    }
  };

  // Função para carregar os armazéns do backend com base no userId
  const loadFamilias = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/familias/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao carregar as famílias" : "Error loading families");
      const data = await response.json();
      const sortedData = data.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'
      console.log("dadosssssss", sortedData);
      // Atualizando os estados com os dados ordenados
      setFamilias(data);
      setFilteredData(sortedData); // Inicializa o estado filtrado com todos os dados
    } catch (error) {
      console.error(language === "pt" ? "Erro ao carregar as famílias:" : "Error loading families:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFamilias();
  }, [companyId, language]);

  const onFinish = async (values: any) => {
    console.log("id " + companyId);
    const FamiliasData = { ...values, userId: userId, empresa_id: companyId }; // Incluindo user_id
    setLoading(true);
    try {
      const response = editingFamilias
        ? await fetch(`${URL_BASE}/familias/${editingFamilias.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(FamiliasData),
          })
        : await fetch(`${URL_BASE}/familias`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(FamiliasData),
          });
      if (response.status === 400 && response.ok === false) {
        const responseData = await response.json();
        message.error(`${responseData.message}`);
        setFilteredData((prevData: any) => [responseData, ...prevData]);
        return;
      }
      if (!response.ok) {
        const errorData = await response.json(); // Lê a mensagem de erro do backend
        console.error("Erro do backend:", errorData);
        throw new Error(errorData.message || (language === "pt" ? "Erro ao salvar a família" : "Error saving family"));
      }
      message.success(
        editingFamilias
          ? language === "pt" ? "Família atualizada com sucesso!" : "Family updated successfully!"
          : language === "pt" ? "Família cadastrada com sucesso!" : "Family registered successfully!"
      );
      setEditingFamilias(null);
      setIsModalVisible(false);
      form.resetFields();
      loadFamilias();
    } catch (error: any) {
      console.error("Erro ao salvar a família:", error.message);
      message.error(error.message); // Exibe a mensagem de erro do backend no frontend
    } finally {
      setLoading(false);
    }
  };

  const codigo_Familias = selectedFamilias?.id || "";
  // Função para excluir o Familia
  const deleteFamilias = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/familias/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao excluir a família" : "Error deleting family");
      message.success(language === "pt" ? "Família excluída com sucesso!" : "Family deleted successfully!");
      loadFamilias();
    } catch (error) {
      console.error(language === "pt" ? "Erro ao excluir a família:" : "Error deleting family:", error);
      message.error(language === "pt" ? "Erro ao excluir a família." : "Error deleting family.");
    } finally {
      setLoading(false);
    }
  };

  const checkCodigoExists = (codigo: string) => {
    return Familias.some((Familias) => Familias.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };

  const editFamilias = (record: any) => {
    setEditingFamilias(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const columns = [
    {
      title: language === "pt" ? "Código" : "Code",
      dataIndex: "codigo",
      key: "codigo",
    },
    {
      title: language === "pt" ? "Família" : "Family",
      dataIndex: "familia",
      key: "familia",
    },
  ];

  const handleMenuClick = ({ key }: any) => {
    if (key === "printCurrent") {
      if (!selectedFamilias) {
        message.warning(language === "pt" ? "Selecione um item" : "Select an item");
        return;
      }
      printFormData(selectedFamilias, printData, user, logo);
    } else if (key === "printAll") {
      console.log(Familias);
      printFamilyData(Familias, printData, user, logo); // Você pode criar ou chamar uma função para imprimir todos os itens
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

  // 3. Update the permission validation logic
  const disableButtons = {
    new: !permissionCreate,
    save: !permissionCreate,
    update: !permissionEdit,
    cancel: !permissionCreate,
    print: !permissionView
  };

  return (
    <ErpLayout>
      <div className="flex justify-center items-center ">
        <div className="flex">
        <GlobalForm style={{ backgroundColor: backgroundColor }}>
          <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
            {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
              <div className="w-full bg-gray-50 rounded-lg md:p-5" style={{ backgroundColor: backgroundColor }}>
                <Space direction="vertical" size="large" className="w-full">
                  <GlobalForm>
                    <Spin spinning={loading} tip={language === "pt" ? "Carregando" : "Loading"}>
                      <Form
                        form={form}
                        name="Familias_form"
                        layout="vertical"
                        onFinish={onFinish}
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
                                  backgroundColor: themeToken?.colorPrimary,
                                  borderColor: themeToken?.colorPrimary,
                                }}
                                onClick={() => {
                                  form.resetFields(); // Limpa os campos do formulário
                                  setEditingFamilias(null); // Limpa o Familia em edição
                                  setShowUpdateButton(false); // Oculta o botão "Atualizar" e exibe "Salvar"
                                  setSelectedFamilias(null);
                                }}
                                disabled={disableNew}
                                loading={loading}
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
                                  loading={loading}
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
                                  loading={loading}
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
                                onClick={() => deleteFamilias(codigo_Familias)}
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: themeToken?.colorPrimary,
                                  borderColor: themeToken?.colorPrimary,
                                }}
                                loading={loading}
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

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <Form.Item
                            name="codigo"
                            label={language === "pt" ? "Código" : "Code"}
                            rules={[{ required: true, message: language === "pt" ? "Por favor, insira o código!" : "Please enter the code!" }]}
                          >
                            <Input placeholder={language === "pt" ? "Digite o código" : "Enter the code"} size="large" />
                          </Form.Item>

                          <Form.Item
                            name="familia"
                            label={language === "pt" ? "Família" : "Family"}
                          >
                            <Input placeholder={language === "pt" ? "Digite a descrição" : "Enter the description"} size="large" />
                          </Form.Item>
                        </div>
                      </Form>
                    </Spin>
                  </GlobalForm>
                </Space>

                <div></div>
              </div>
            )}
          </PermissionValidator>
        </GlobalForm>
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
            onChange={(e) => handleSearch(e.target.value)} // Filtra enquanto o usuário digita
          />

          {/* Tabela */}
          {loading ? (
            <Spin tip={language === "pt" ? "Carregando famílias..." : "Loading families..."} />
          ) : (
            <Table
              columns={[
                {
                  title: language === "pt" ? "Código" : "Code",
                  dataIndex: "codigo",
                  key: "codigo",
                },
                {
                  title: language === "pt" ? "Família" : "Family",
                  dataIndex: "familia",
                  key: "familia",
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
                  editFamilias(record);
                  setShowUpdateButton(true);
                  setSelectedFamilias(record);
                },
              })}
            />
          )}
        </Space>
      </div>
      </div>
    </ErpLayout>
  );
}