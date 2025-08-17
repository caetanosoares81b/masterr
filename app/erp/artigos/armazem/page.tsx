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
  Dropdown,
  Menu,
  theme,
} from "antd";

import { jwtDecode, JwtPayload } from "jwt-decode";
import { useEffect, useState } from "react";
import { DetalhesArmazem } from "../../inventarios/components/types";

import { decode } from "jsonwebtoken";
import { printAllFormData, printFormData } from "../components/print";
import { printWarehouseData } from "./components/print";
import { useLanguage } from "@/app/context/LanguageContext";
import PermissionValidator from "@/components/validator";

// 1. Update the DecodedToken interface
interface DecodedToken {
  empresa_id: any;
  empresa: any;
  nome: string;
  id: string;
  plano: any;
  isAdmin?: boolean;
  permissions?: {
    armazens?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
}
interface CustomJwtPayload extends JwtPayload {
  id: string;
  pacote: string;
  perfil: string;
  empresa_id: number;
  empresa: {
    id: number;
    nome: string;
    codigo: string;
    pacote: string;
  };
}
const provincesMozambique = [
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
export default function Armazens() {
  const { Title } = Typography;
  const [form] = Form.useForm();
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [editingWarehouse, setEditingWarehouse] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<DetalhesArmazem | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [printAll, setPrintAll] = useState<any>();
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
  const [filteredData, setFilteredData] = useState(warehouses);
  const[logo, setLogo] = useState<string | null>(null);
  const { language } = useLanguage();
    const { token } = theme.useToken();
    const backgroundColor = token.colorBgContainer;

    // 2. Add permission states
    const [permissionCreate, setPermissionCreate] = useState(false);
    const [permissionEdit, setPermissionEdit] = useState(false);
    const [permissionView, setPermissionView] = useState(false);

    useEffect(() => {
      try {
        const token = localStorage.getItem("user");
        const companyData = localStorage.getItem("companyData");
        const storedLogo = localStorage.getItem("logoImage");
    
        if (storedLogo) {
          setLogo(storedLogo);
          console.log("Logo from localStorage:", storedLogo);
        }
    
        if (companyData) {
          try {
            const companyDataJson = JSON.parse(companyData);
            console.log("Company Data:", companyDataJson);
    
            setLogo(companyDataJson.logotipoUrl);
            setCompanyId(companyDataJson.id);
            setPrintData(companyDataJson);
            setPermissionCreate(true);
            setPermissionEdit(true);
            setPermissionView(true);
            setUserId(null);
            setUser("admin");
          } catch (jsonError) {
            console.error("Erro ao analisar companyData:", jsonError);
          }
          return; // Evita executar o código do token se companyData for válido
        }
    
        if (token) {
          try {
            const decodedUser: DecodedToken = decode(token) as DecodedToken;
    
            if (decodedUser.permissions?.armazens) {
              const { create, edit, view } = decodedUser.permissions.armazens;
              setPermissionCreate(!!create);
              setPermissionEdit(!!edit);
              setPermissionView(!!view);
            }
    
            setUser(decodedUser.nome);
            setUserId(decodedUser.id);
            setCompanyId(decodedUser.empresa_id);
            setPrintData(decodedUser.empresa);
          } catch (decodeError) {
            console.error("Erro ao decodificar o token:", decodeError);
          }
        }
      } catch (error) {
        console.error("Erro inesperado no useEffect:", error);
      }
    }, []);
    

   
    // Function to handle search
    const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if (value) {
      setFilteredData(
        warehouses.filter(
          ({ codigo, descricao }) =>
            codigo.toLowerCase().includes(lowerCaseValue) ||
            descricao.toLowerCase().includes(lowerCaseValue)
        )
      );
    } else {
      setFilteredData([]);
    }
  };
  // Function to load warehouses from the backend based on userId
  const loadWarehouses = async () => {
  console.log(companyId);
  setLoading(true);
  console.log(companyId);
  try {
      const response = await fetch(`${URL_BASE}/armazens/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok)
        throw new Error(
          language === "pt"
            ? "Erro ao carregar os armazéns"
            : "Error loading warehouses"
        );
      const data = await response.json();

      const sortedData = data.sort((a: any, b: any) => b.id - a.id); // Descending sort by 'id'

      console.log("dadosssssss", sortedData);
      setWarehouses(data);
      setFilteredData(sortedData); // Initialize filtered state with all data
    } catch (error) {
      console.error(
        language === "pt" ? "Erro ao carregar armazéns:" : "Error loading warehouses:",
        error
      );
    } finally {
      setLoading(false);
    }
  };
  console.log(companyId);
  useEffect(() => {
    loadWarehouses();
  }, [companyId, language]);

  const onFinish = async (values: any) => {
    console.log("id " + companyId);
    console.log(userId);
    const warehouseData = { ...values, user_id: userId, empresa_id: companyId }; // Including user_id
    setLoading(true);
    try {
      const response = editingWarehouse
        ? await fetch(`${URL_BASE}/armazens/${editingWarehouse.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(warehouseData),
          })
        : await fetch(`${URL_BASE}/armazens`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(warehouseData),
          });
      if (response.status === 400 && response.ok === false) {
        const responseData = await response.json();
        console.log(responseData);
        message.error(`${responseData.message}`);
        return;
      }
      if (!response.ok) {
        const errorData = await response.json(); // Reads the error message from the backend
        console.error("Backend error:", errorData);
        throw new Error(errorData.message || language === "pt" ? "Erro ao salvar o armazém" : "Error saving warehouse");
      }

      message.success(
        editingWarehouse
          ? language === "pt"
            ? "Armazém atualizado com sucesso!"
            : "Warehouse updated successfully!"
          : language === "pt"
            ? "armazem cadastrado com sucesso!"
            : "Warehouse registered successfully!"
      );
      setEditingWarehouse(null);
      setIsModalVisible(false);
      form.resetFields();
      loadWarehouses();
    } catch (error: any) {
      console.error("Error saving warehouse:", error.message);
    } finally {
      setLoading(false);
    }
  };
  const warehouseCode = selectedWarehouse?.id || "";
  // Function to delete the warehouse
  const deleteWarehouse = async (codigo: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/armazem/${codigo}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok)
        throw new Error(
          language === "pt"
            ? "Erro ao excluir o armazém"
            : "Error deleting warehouse"
        );
      message.success(
        language === "pt"
          ? "Armazém excluído com sucesso!"
          : "Warehouse deleted successfully!"
      );
      loadWarehouses();
    } catch (error) {
       console.error(
            language === "pt" ? "Erro ao excluir o armazém:" : "Error deleting warehouse:",
             error
        );
         message.error(
            language === "pt" ? "Erro ao excluir o armazém." : "Error deleting warehouse."
        );
    } finally {
      setLoading(false);
    }
  };
  const checkCodeExists = (codigo: string) => {
    return warehouses.some((warehouse) => warehouse.codigo === codigo);
  };

    const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodeExists(changedValues.codigo);
      setShowUpdateButton(exists); // Shows the "Update" button if the code exists
    }
  };
    const editWarehouse = (record: any) => {
    setEditingWarehouse(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };
  const handleMenuClick = ({ key }: any) => {
      if (key === "printCurrent") {
        if (!selectedWarehouse) {
          message.warning(language==="pt"?"Selecione um item":"Select an item");
          return;
        }
        printFormData(selectedWarehouse, printData, user, logo);
      } else if (key === "printAll") {
        console.log(warehouses);
        printWarehouseData(warehouses, printData, user, logo); // You can create or call a function to print all items
      }
    };

    const menu = (
      <Menu onClick={handleMenuClick}>
        <Menu.Item key="printCurrent">
          {language==="pt"?"Imprimir Item Atual":"Print Current Item"}
        </Menu.Item>
        <Menu.Item key="printAll">
          {language==="pt"?"Imprimir Tudo":"Print All"}
        </Menu.Item>
      </Menu>
    );

  return (
    <ErpLayout>
      <div className="flex justify-center items-center ">
      <div className="flex">
        <GlobalForm style={{backgroundColor:backgroundColor}}>
          
          <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
            {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
              <div className="w-full bg-gray-50 rounded-lg md:p-5" style={{backgroundColor:backgroundColor}}>
                <Space direction="vertical" size="large" className="w-full">
                  <GlobalForm>
                    <Spin spinning={loading} tip={language === "pt" ? "Carregando ..." : "Loading ..."}>
                      <Form
                        form={form}
                        name="warehouses_form"
                        layout="vertical"
                        onFinish={onFinish}
                        className="flex flex-col gap-5"
                        onValuesChange={handleFormChange}
                      >
                        <div className="md:p-5">
                          <div className="w-full flex md:justify-start md:gap-5 gap-2">
                            <Form.Item>
                              <Button
                                type="primary"
                                icon={<FilePdfFilled />}
                                disabled={disableNew}
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: token.colorPrimary,
                                  borderColor: token.colorPrimary,
                                }}
                                onClick={() => {
                                  form.resetFields(); // Clears the form fields
                                  setEditingWarehouse(null); // Clears the warehouse being edited
                                  setShowUpdateButton(false); // Hides the "Update" button and displays "Save"
                                  setSelectedWarehouse(null);
                                }}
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
                                    backgroundColor: token.colorPrimary,
                                    borderColor: token.colorPrimary,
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
                                  disabled={disableUpdate}
                                  htmlType="submit"
                                  style={{
                                    borderRadius: "6px",
                                    backgroundColor: token.colorPrimary,
                                    borderColor: token.colorPrimary,
                                  }}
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
                                disabled={disableCancel}
                                onClick={() => deleteWarehouse(warehouseCode)}
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: token.colorPrimary,
                                  borderColor: token.colorPrimary,
                                }}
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
                                  disabled={disablePrint}
                                  style={{
                                    borderRadius: "6px",
                                    backgroundColor: token.colorPrimary,
                                    borderColor: token.colorPrimary,
                                  }}
                                >
                                  <PrinterOutlined /> <div className=" hidden md:block"> {language === "pt" ? "Imprimir" : "Print"} </div><DownOutlined />
                                </Button>
                              </Dropdown>
                            </Form.Item>
                          </div>
                        </div>

                        <div className="bg-gray-100 p-3 rounded-md border border-gray-200">
                          <div className=" grid grid-cols-2 gap-5">
                            <Col>
                              <Form.Item
                                name="codigo"
                                label={language === "pt" ? "Código" : "Code"}
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      language === "pt"
                                        ? "Por favor, insira o código!"
                                        : "Please enter the code!",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder={
                                    language === "pt"
                                      ? "Digite o código"
                                      : "Enter the code"
                                  }
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                            <Col>
                              <Form.Item
                                name="descricao"
                                label={
                                  language === "pt" ? "Descrição" : "Description"
                                }
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      language === "pt"
                                        ? "Por favor, insira uma descrição!"
                                        : "Please enter a description!",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder={
                                    language === "pt"
                                      ? "Digite a descrição"
                                      : "Enter the description"
                                  }
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                          </div>

                          <div className=" grid md:grid-cols-3 grid-cols-2 gap-5">
                            <Col>
                              <Form.Item
                                name="provincia"
                                label={language === "pt" ? "Província" : "Province"}
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      language === "pt"
                                        ? "Por favor, selecione a província!"
                                        : "Please select the province!",
                                  },
                                ]}
                              >
                                <Select
                                  placeholder={
                                    language === "pt"
                                      ? "Selecione a província"
                                      : "Select the province"
                                  }
                                  size="large"
                                >
                                  {provincesMozambique.map((provincia) => (
                                    <Select.Option key={provincia} value={provincia}>
                                      {provincia}
                                    </Select.Option>
                                  ))}
                                </Select>
                              </Form.Item>
                            </Col>
                            <Col>
                              <Form.Item
                                name="distritoCidade"
                                label={
                                  language === "pt"
                                    ? "Distrito/Cidade"
                                    : "District/City"
                                }
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      language === "pt"
                                        ? "Por favor, insira o distrito ou cidade!"
                                        : "Please enter the district or city!",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder={
                                    language === "pt"
                                      ? "Digite o distrito ou cidade"
                                      : "Enter the district or city"
                                  }
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                            <Col>
                              <Form.Item
                                name="bairro"
                                label={language === "pt" ? "Bairro" : "Neighborhood"}
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      language === "pt"
                                        ? "Por favor, insira o bairro!"
                                        : "Please enter the neighborhood!",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder={
                                    language === "pt"
                                      ? "Digite o bairro"
                                      : "Enter the neighborhood"
                                  }
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                          </div>

                          <Row gutter={16}>
                            <Col>
                              <Form.Item
                                name="numero"
                                label={language === "pt" ? "Número" : "Number"}
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      language === "pt"
                                        ? "Por favor, insira o número!"
                                        : "Please enter the number!",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder={
                                    language === "pt"
                                      ? "Digite o número"
                                      : "Enter the number"
                                  }
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                          </Row>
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
          {/* Search field */}
          <Input.Search
            placeholder={
              language === "pt"
                ? "Pesquise por código ou descrição"
                : "Search by code or description"
            }
            allowClear
            enterButton={language === "pt" ? "Pesquisar" : "Search"}
            size="large"
            onSearch={handleSearch}
              onChange={(e) => handleSearch(e.target.value)} // Filters while the user types
          />

          {/* Table */}
          {loading ? (
            <Spin
              tip={
                language === "pt"
                  ? "Carregando "
                  : "Loading "
              }
            />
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
                  title: language === "pt" ? "Descrição" : "Description",
                  dataIndex: "descricao",
                  key: "descricao",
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
                  editWarehouse(record);
                  setShowUpdateButton(true);
                  setSelectedWarehouse(record);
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