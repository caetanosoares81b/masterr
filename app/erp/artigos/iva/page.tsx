"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
  CloseOutlined,
  DownOutlined,
  EditOutlined,
  FilePdfFilled,
  PrinterOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { Button, Form, Space, message, Table, Input, Spin, Menu, Dropdown, notification, theme } from "antd";

import { jwtDecode, JwtPayload } from "jwt-decode";
import { useEffect, useState, useRef } from "react";
import { printFormData, printIvaData } from "./components/print";
import { useLogin } from '../../../context/AuthContext';
import { decode } from "jsonwebtoken";
import { useLanguage } from "@/app/context/LanguageContext";
import PermissionValidator from "@/components/validator";

interface Iva {
  codigo: string;
  id: string;
  descricao: string;
  taxa: string;
}

interface DecodedToken extends JwtPayload {
  plano: any;
  empresa_id: number;
  empresa: any;
  id: number;
  perfil: string;
  email: string;
  exp: number;
  nome: string;
  posicao: string;
  empresas: string; // String JSON, ex: '["Empresa A", "Empresa C"]'
  permissions?: {
    iva?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean;
}

const Ivas = () => {
  const [form] = Form.useForm();
  const [ivas, setivas] = useState<Iva[]>([]);
  const [editingIvas, setEditingIvas] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<number | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedIvas, setSelectedIvas] = useState<Iva | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);

  const { useToken } = theme;
  const { token } = useToken();
  const backgroundColor = token?.colorBgContainer;
  const textColor = token?.colorText;
  const { language } = useLanguage();
  const [logo, setLogo] = useState<string | null>(null);
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
  const [filteredData, setFilteredData] = useState<Iva[]>([]);
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout>();
  const { token: authToken, logout, isAuthenticated } = useLogin();
  const decodeToken = (token: string | null) => {
    if (!token) {
      return null;
    }
    try {
      const decodedToken = jwtDecode<DecodedToken>(token);
      return decodedToken;
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
      notification.error({
        message: language === "pt" ? 'Sessão expirada' : "Session expired",
        description: language === "pt" ? 'A sua sessão expirou, por favor volte a fazer login.' : "Your session has expired, please log in again.",
      });
      logout();
      return null;
    }
  };

  useEffect(() => {
    if (!authToken) return;

    try {
      const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
      const companyData = localStorage.getItem("companyData");
      const storedLogo = localStorage.getItem("logoImage");

      if (storedLogo) {
        setLogo(storedLogo);
      }

      if (decodedUser.isAdmin === true && companyData) {
        const companyDataJson = JSON.parse(companyData);
        setPermissionCreate(true);
        setPermissionEdit(true);
        setPermissionView(true);
        setUserId(null);
        setUser("admin");
        setLogo(companyDataJson.logotipoUrl);
        setCompanyId(companyDataJson.id);
        setPrintData(companyDataJson);
        // Load IVAs for admin
        loadivas(companyDataJson.id);
      } else if (decodedUser.permissions?.iva) {
        const { create, edit, view } = decodedUser.permissions.iva;
        setPermissionCreate((prev) => prev || !!create);
        setPermissionEdit((prev) => prev || !!edit);
        setPermissionView((prev) => prev || !!view);
        setUser(decodedUser.nome);
        setUserId(decodedUser.id);
        setCompanyId(decodedUser.empresa_id);
        setPrintData(decodedUser.empresa);
        // Load IVAs for regular user
        loadivas(decodedUser.empresa_id);
      }
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
      setLoading(false);
    }
  }, [authToken]); // Only depend on authToken
  

  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if (value) {
      setFilteredData(
        ivas.filter(
          ({ id, descricao }: any) =>
            id.toString().toLowerCase().includes(lowerCaseValue) ||
            descricao.toLowerCase().includes(lowerCaseValue)
        )
      );
    } else {
      setFilteredData(ivas);
    }
  };

  // Função para carregar os armazéns do backend com base no userId
  const loadivas = async (id: number) => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    setLoading(true);

   

    try {
      const response = await fetch(`${URL_BASE}/ivas/user/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao carregar os Iva" : "Error loading Iva");
      const data = await response.json();

      const sortedData = data.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'

      // Atualizando os estados com os dados ordenados
      setivas(data);
      setFilteredData(sortedData); // Inicializa o estado filtrado com todos os dados
   setLoading(false);
    } catch (error) {
      console.error(language === "pt" ? "Erro ao carregar os Iva:" : "Error loading Iva:", error);
      message.error(language === "pt" ? "Erro ao carregar os Iva." : "Error loading Iva.");
    } finally {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      setLoading(false);
    }
  };

  console.log(companyId);
  const onFinish = async (values: any) => {
    setLoading(true);
    console.log(companyId);
    if (!companyId) {
      message.error(language === "pt" ? 'Erro ao obter dados da empresa.' : 'Failed to retrieve company data.');
      return;
    }
    const IvasData = { ...values, userId: userId, empresa_id: companyId }; // Incluindo user_id

    try {
      const response = editingIvas
        ? await fetch(`${URL_BASE}/ivas/${editingIvas.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(IvasData),
          })
        : await fetch(`${URL_BASE}/ivas`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(IvasData),
          });
      if (response.status === 400 && response.ok === false) {
        const responseData = await response.json();
        message.error(`${responseData.error || "erro ao salvar tente novamente"} `);
        return;
      }
      if (!response.ok) {
        const errorData = await response.json(); // Lê a mensagem de erro do backend
        console.error("Erro do backend:", errorData);
        throw new Error(errorData.message || (language === "pt" ? "Erro ao salvar o Iva" : "Error saving Iva"));
      }

      message.success(
        editingIvas
          ? language === "pt" ? "Iva atualizado com sucesso!" : "Iva updated successfully!"
          : language === "pt" ? "Iva cadastrado com sucesso!" : "Iva registered successfully!"
      );
      setEditingIvas(null);
      setIsModalVisible(false);
      form.resetFields();
      loadivas(companyId);
    } catch (error: any) {
      console.error(language === "pt" ? "Erro ao salvar o Iva:" : "Error saving Iva:", error.message);
      message.error(error.message); // Exibe a mensagem de erro do backend no frontend
    } finally {
      setLoading(false);
    }
  };
  const codigo_Ivas = selectedIvas?.id || "";
  // Função para excluir o armazém
  const deleteIvas = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/ivas/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao excluir o Iva" : "Error deleting Iva");
      message.success(language === "pt" ? "Iva excluído com sucesso!" : "Iva deleted successfully!");
      loadivas(companyId);
    } catch (error) {
      console.error(language === "pt" ? "Erro ao excluir o Iva:" : "Error deleting Iva:", error);
      message.error(language === "pt" ? "Erro ao excluir o Iva." : "Error deleting Iva.");
    } finally {
      setLoading(false);
    }
  };
  const checkCodigoExists = (codigo: string) => {
    return ivas.some((Ivas) => Ivas?.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };
  const editIvas = (record: any) => {
    setEditingIvas(record);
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
      title: language === "pt" ? "Taxa (%)" : "Tax (%)",
      dataIndex: "taxa",
      key: "taxa",
    },
    {
      title: language === "pt" ? "Descrição" : "Description",
      dataIndex: "descricao",
      key: "descricao",
    },
  ];

  const handleMenuClick = ({ key }: any) => {
    if (key === "printCurrent") {
      if (!selectedIvas) {
        message.warning(language === "pt" ? "Selecione um item" : "Select an item");
        return;
      }

      printFormData(selectedIvas, printData, user, logo);
    } else if (key === "printAll") {
      printIvaData(ivas, printData, user, logo); // Você pode criar ou chamar uma função para imprimir todos os itens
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
      <div className="flex justify-center items-center ">
        <GlobalForm style={{ backgroundColor: backgroundColor }}>
          <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
            {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
              <div className="w-full bg-gray-50 rounded-lg p-5" style={{ backgroundColor: backgroundColor }}>
                <Space direction="vertical" size="large" className="w-full">
                  <GlobalForm>
                    <Spin spinning={loading} tip={language === "pt" ? "Carregando ..." : "Loading ..."}>
                      <Form
                        form={form}
                        name="ivas_form"
                        layout="vertical"
                        onFinish={onFinish}
                        className="flex flex-col gap-5"
                        onValuesChange={handleFormChange}
                      >
                        <div className="md:p-5">
                          <div className="w-full flex justify-start md:gap-5 gap-2">
                            <Form.Item>
                              <Button
                                type="primary"
                                icon={<FilePdfFilled />}
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: token?.colorPrimary,
                                  borderColor: token?.colorPrimary,
                                }}
                                onClick={() => {
                                  form.resetFields(); // Limpa os campos do formulário
                                  setEditingIvas(null); // Limpa o armazém em edição
                                  setShowUpdateButton(false); // Oculta o botão "Atualizar" e exibe "Salvar"
                                  setSelectedIvas(null);
                                }}
                                disabled={disableNew}
                              >
                                <div className=" hidden md:block">{language === "pt" ? "Novo" : "New"}</div>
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
                                    backgroundColor: token?.colorPrimary,
                                    borderColor: token?.colorPrimary,
                                  }}
                                  disabled={disableSave}
                                >
                                  <div className=" hidden md:block">{language === "pt" ? "Guardar" : "Save"}</div>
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
                                    backgroundColor: token?.colorPrimary,
                                    borderColor: token?.colorPrimary,
                                  }}
                                  disabled={disableUpdate}
                                >
                                  <div className=" hidden md:block">{language === "pt" ? "Atualizar" : "Update"}</div>
                                </Button>
                              </Form.Item>
                            )}

                            <Form.Item>
                              <Button
                                type="primary"
                                icon={<CloseOutlined />}
                                onClick={() => deleteIvas(codigo_Ivas)}
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: token?.colorPrimary,
                                  borderColor: token?.colorPrimary,
                                }}
                                disabled={disableCancel}
                              >
                                <div className=" hidden md:block">{language === "pt" ? "Anular" : "Cancel"}</div>
                              </Button>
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
                                  <PrinterOutlined /> <div className=" hidden md:block">{language === "pt" ? "Imprimir" : "Print"}</div> <DownOutlined />
                                </Button>
                              </Dropdown>
                            </Form.Item>
                          </div>
                        </div>

                        <div className="flex flex-col md:flex-row w-full items-center justify-center gap-10">
                          <Form.Item
                            name="codigo"
                            label={language === "pt" ? "Código" : "Code"}
                            rules={[
                              {
                                required: true,
                                message: language === "pt" ? "Por favor, insira o código!" : "Please enter the code!",
                              },
                            ]}
                          >
                            <Input placeholder={language === "pt" ? "Digite o código" : "Enter the code"} size="large" />
                          </Form.Item>

                          <Form.Item
                            name="taxa"
                            label={language === "pt" ? "Taxa (%)" : "Tax (%)"}
                            rules={[
                              {
                                required: true,
                                message: language === "pt" ? "Por favor, insira a taxa!" : "Please enter the tax!",
                              },
                            ]}
                          >
                            <Input placeholder={language === "pt" ? "Digite a taxa" : "Enter the tax"} size="large" type="number" />
                          </Form.Item>

                          <Form.Item
                            name="descricao"
                            label={language === "pt" ? "Descrição" : "Description"}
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
          <div className="bg-slate-50 rounded-lg p-5">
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
                <Spin tip={language === "pt" ? "Carregando Iva..." : "Loading Iva..."} />
              ) : (
                <Table
                  columns={columns}
                  dataSource={filteredData}
                  rowKey="id"
                  pagination={{
                    pageSize: 5,
                    showSizeChanger: false,
                    showQuickJumper: true,
                  }}
                  onRow={(record) => ({
                    onClick: () => {
                      editIvas(record);
                      setShowUpdateButton(true);
                      setSelectedIvas(record);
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
export default Ivas