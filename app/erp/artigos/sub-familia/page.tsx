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
  theme,
} from "antd";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { printFormData, printSubfamiliaData } from "./components/print";
import { decode } from "jsonwebtoken";
import { useLanguage } from "@/app/context/LanguageContext";
import PermissionValidator from "@/components/validator";
import { useLogin } from "@/app/context/AuthContext";

interface Familia {
  id:string
  codigo: string;
  nome: string;
  familia:string
}

interface Subfamilia {
  id: number;
  codigo: string;
  familia_codigo: string;
  nome: string;
  user_id: string;
}
interface DecodedToken {
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    sub_familia?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean;
}
interface Iva{
  id:string,
  descricao:string,
  taxa:string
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

export default function Subfamilias() {
  const { Title } = Typography;
  const [form] = Form.useForm();
  const [subfamilias, setsubfamilias] = useState<any[]>([]);
  const [editingsubfamilias, setEditingsubfamilias] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedsubfamilias, setSelectedsubfamilias] = useState<Iva>();
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [familias, setFamilias] = useState<Familia[]>([]);
    const { language } = useLanguage();
        const { token } = theme.useToken();
    const backgroundColor = token?.colorBgContainer;
    const[logo, setLogo] = useState<string | null>(null);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
 const [filteredData, setFilteredData] = useState(subfamilias);
 const [permissionCreate, setPermissionCreate] = useState(false);
const [permissionEdit, setPermissionEdit] = useState(false);
const [permissionView, setPermissionView] = useState(false);
  const { token: authToken, logout, isAuthenticated } = useLogin();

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
   
       if (decodedUser.permissions?.sub_familia) {
         const { create, edit, view } = decodedUser.permissions.sub_familia
   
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
   const handleSearch = (value: string) => {
        const lowerCaseValue = value.trim().toLowerCase();
         if (value) {
            setFilteredData(
                subfamilias.filter(({ codigo, nome }) => {
                    const codigoStr = typeof codigo === "string" ? codigo.toLowerCase() : "";
                    const nomeStr = typeof nome === "string" ? nome.toLowerCase() : "";

                  return  codigoStr.includes(lowerCaseValue) ||
                         nomeStr.includes(lowerCaseValue);

                } )
            );
        } else {
            setFilteredData([]);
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
          
        } catch (error) {
          console.error("Erro ao decodificar o token:", error);
        }
      }
  
  
    }, []);
  // Função para carregar os armazéns do backend com base no userId
  const loadsubfamilias = async () => {
    if (!companyId) return;
    setLoading(true);
    
    try {
      const response = await fetch(`${URL_BASE}/subfamilias/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao carregar as subfamílias" : "Error loading subfamilies");
      const data = await response.json();
      const sortedData = data.sort((a:any, b:any) => b.id - a.id); // Ordenação decrescente por 'id'
    console.log("dadosssssss",sortedData) 
      // Atualizando os estados com os dados ordenados
      setsubfamilias(sortedData);
      setFilteredData(sortedData);
    } catch (error) {
console.log(language === "pt" ? "Não foi possivel carregar as subfamílias:" : "Failed to load subfamilies:", error)
        

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadsubfamilias();
  }, [companyId, language]);


  const loadFamilias = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(
        `${URL_BASE}/familias/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }
      );
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao carregar as famílias" : "Error loading families");
      const data: Familia[] = await response.json();
      setFamilias(data);
    } catch (error) {
        console.error(language === "pt" ? "Erro ao carregar as famílias:" : "Error loading families:", error);
     
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (companyId) {
      loadFamilias();
     /* loadSubfamilias();*/
    }
  }, [companyId, language]);
  const onFinish = async (values: any) => {
    setLoading(true);
    console.log("id " + companyId);

    const subfamiliasData = { ...values, userId: userId || null, empresa_id: companyId }; // Incluindo user_id
    
    try {
      const response = editingsubfamilias
        ? await fetch(`${URL_BASE}/subfamilias/${editingsubfamilias.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(subfamiliasData),
          })
        : await fetch(`${URL_BASE}/subfamilias`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(subfamiliasData),
          });
          if(response.status===400 && response.ok===false){
            const responseData = await response.json();
            message.error(`${responseData.message}`)
            return
            
          }
      if (!response.ok) {
        const errorData = await response.json(); // Lê a mensagem de erro do backend
        console.error("Erro do backend:", errorData);
        throw new Error(errorData.message || (language === "pt" ? "Erro ao salvar a Subfamília" : "Error saving Subfamily"));
      }

      message.success(
        editingsubfamilias
          ? language === "pt" ? "Subfamília atualizada com sucesso!" : "Subfamily updated successfully!"
          : language === "pt" ? "Subfamília cadastrada com sucesso!" : "Subfamily registered successfully!"
      );
      setEditingsubfamilias(null);
      setIsModalVisible(false);
      form.resetFields();
      loadsubfamilias();
    } catch (error: any) {
      console.error(language === "pt" ? "Erro ao salvar a subfamília:" : "Error saving subfamily:", error.message);
      message.error(error.message); // Exibe a mensagem de erro do backend no frontend
    } finally {
      setLoading(false);
    }
  };
  const codigo_subfamilias = selectedsubfamilias?.id || "";

  const deletesubfamilias = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/subfamilias/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao excluir a subfamília" : "Error deleting subfamily");
      message.success(language === "pt" ? "Subfamília excluída com sucesso!" : "Subfamily deleted successfully!");
      loadsubfamilias();
    } catch (error) {
      console.error(language === "pt" ? "Erro ao excluir a subfamília:" : "Error deleting subfamily:", error);
      message.error(language === "pt" ? "Erro ao excluir a subfamília." : "Error deleting subfamily.");
    } finally {
      setLoading(false);
    }
  };
  const checkCodigoExists = (codigo: string) => {
    return subfamilias.some((subfamilias) => subfamilias.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };
  const editsubfamilias = (record: any) => {
    setEditingsubfamilias(record);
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
      title: language === "pt" ? "Subfamília" : "Subfamily",
      dataIndex: "nome",
      key: "nome",
    },
  ];


  const handleMenuClick = ({ key }:any) => {
    if (key === "printCurrent") {
      if(!selectedsubfamilias){
        message.warning(language === "pt" ? "Selecione um item" : "Select an item");
        return;
      }
      printFormData(selectedsubfamilias, printData, user,logo);
    } else if (key === "printAll") {
     console.log(subfamilias)
     printSubfamiliaData(subfamilias,printData,user,logo); // Você pode criar ou chamar uma função para imprimir todos os itens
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
      <div className="flex justify-around px-10">
      <div className="flex justify-center items-center ">
        <GlobalForm style={{backgroundColor:backgroundColor}}>
          <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
            {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
              <div className="w-full bg-gray-50 rounded-lg md:p-5" style={{backgroundColor:backgroundColor}}>
                <Space direction="vertical" size="large" className="w-full">
                  <GlobalForm>
                    <Spin spinning={loading} tip={language === "pt" ? "Carregando ..." : "Loading ..."}>
                      <Form
                        form={form}
                        name="subfamilias_form"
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
                                  backgroundColor: token?.colorPrimary,
                                  borderColor: token?.colorPrimary,
                                }}
                                onClick={() => {
                                  form.resetFields(); // Limpa os campos do formulário
                                  setEditingsubfamilias(null); // Limpa o Iva em edição
                                  setShowUpdateButton(false); // Oculta o botão "Atualizar" e exibe "Salvar"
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
                                    backgroundColor: token?.colorPrimary,
                                    borderColor: token?.colorPrimary,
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
                                    backgroundColor: token?.colorPrimary,
                                    borderColor: token?.colorPrimary,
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
                                onClick={() => deletesubfamilias(codigo_subfamilias)}
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: token?.colorPrimary,
                                  borderColor: token?.colorPrimary,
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
                                    backgroundColor: token?.colorPrimary,
                                    borderColor: token?.colorPrimary,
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
                          >
                            <Input
                              placeholder={language === "pt" ? "Código será gerado automaticamente" : "Code will be generated automatically"}
                              size="large"
                            />
                          </Form.Item>

                          <Form.Item
                            label={language === "pt" ? "Família" : "Family"}
                            name="familia_codigo"
                          >
                            <Select
                              showSearch
                              placeholder={language === "pt" ? "Selecione uma família" : "Select a family"}
                              size="large"
                              filterOption={(input: any, option: any) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                              }
                            >
                              {familias.map((familia) => (
                                <Select.Option key={familia.id} value={familia.codigo} label={familia.familia}>
                                  {familia.familia}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>

                          <Form.Item
                            name="nome"
                            label={language === "pt" ? "Subfamília" : "Subfamily"}
                            rules={[{ required: true, message: language === "pt" ? "Por favor, insira o nome da subfamília!" : "Please enter the subfamily name!" }]}
                          >
                            <Input placeholder={language === "pt" ? "Digite o nome da subfamília" : "Enter the subfamily name"} size="large" />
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
            <Spin tip={language === "pt" ? "Carregando subfamílias..." : "Loading subfamilies..."} />
          ) : (
            <Table
              columns={[
                {
                  title: language === "pt" ? "Código" : "Code",
                  dataIndex: "codigo",
                  key: "codigo",
                },
                {
                  title: language === "pt" ? "Subfamília" : "Subfamily",
                  dataIndex: "nome",
                  key: "nome",
                },
                {
                  title: language === "pt" ? "Família" : "Family",
                  dataIndex: "familia",
                  key: "famolia",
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
                  editsubfamilias(record);
                  setShowUpdateButton(true);
                  setSelectedsubfamilias(record);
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