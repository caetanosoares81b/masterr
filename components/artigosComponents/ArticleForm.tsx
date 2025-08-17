/** @format */

"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
  CloseOutlined,
  DeleteOutlined,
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
} from "antd";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";

interface Familia {
  id:string
  codigo: string;
  nome: string;
}

interface Subfamilia {
  id: number;
  codigo: string;
  familia_codigo: string;
  nome: string;
  user_id: string;
}
interface DecodedToken {
  id: string;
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

export default function ArtFoc() {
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
  const URL_BASE = "http://localhost:3001";

  const [filteredData, setFilteredData] = useState(subfamilias);

  // Função para manipular a pesquisa
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    setFilteredData(
      subfamilias.filter(
        ({ codigo, descricao }) =>
          codigo.toLowerCase().includes(lowerCaseValue) ||
          descricao.toLowerCase().includes(lowerCaseValue)
      )
    );
  };

  // Extrair o userId do token JWT
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedToken = jwtDecode<DecodedToken>(token);
        setUserId(decodedToken.id || null);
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
  // Função para carregar os armazéns do backend com base no userId
  const loadsubfamilias = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/subfamilias/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao carregar os armazéns");
      const data = await response.json();
      setsubfamilias(data);
    } catch (error) {
      console.error("Erro ao carregar os armazéns:", error);
      message.error("Erro ao carregar os armazéns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadsubfamilias();
  }, [userId]);


  const loadFamilias = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(
        `${URL_BASE}/familias/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        }
      );
      if (!response.ok) throw new Error("Erro ao carregar as famílias");
      const data: Familia[] = await response.json();
      setFamilias(data);
    } catch (error) {
      console.error("Erro ao carregar as famílias:", error);
      message.error("Erro ao carregar as famílias.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (companyId) {
      loadFamilias();
     /* loadSubfamilias();*/
    }
  }, [companyId]);
  const onFinish = async (values: any) => {
    console.log("id " + companyId);

    const subfamiliasData = { ...values, userId: userId, empresa_id: companyId }; // Incluindo user_id
    setLoading(true);
    try {
      const response = editingsubfamilias
        ? await fetch(`${URL_BASE}/subfamilias/${editingsubfamilias.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            },
            body: JSON.stringify(subfamiliasData),
          })
        : await fetch(`${URL_BASE}/subfamilias`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            },
            body: JSON.stringify(subfamiliasData),
          });

      if (!response.ok) {
        const errorData = await response.json(); // Lê a mensagem de erro do backend
        console.error("Erro do backend:", errorData);
        throw new Error(errorData.message || "Erro ao salvar o armazém");
      }

      message.success(
        editingsubfamilias
          ? "Armazém atualizado com sucesso!"
          : "Armazém cadastrado com sucesso!"
      );
      setEditingsubfamilias(null);
      setIsModalVisible(false);
      form.resetFields();
      loadsubfamilias();
    } catch (error: any) {
      console.error("Erro ao salvar o armazém:", error.message);
      message.error(error.message); // Exibe a mensagem de erro do backend no frontend
    } finally {
      setLoading(false);
    }
  };
  const codigo_subfamilias = selectedsubfamilias?.id || "";
  // Função para excluir o armazém
  const deletesubfamilias = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/subfamilias/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao excluir o armazém");
      message.success("Armazém excluído com sucesso!");
      loadsubfamilias();
    } catch (error) {
      console.error("Erro ao excluir o armazém:", error);
      message.error("Erro ao excluir o armazém.");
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
      title: "Código",
      dataIndex: "codigo",
      key: "codigo",
    },
    {
      title: "Taxa (%)",
      dataIndex: "taxa",
      key: "taxa",
    },
    {
      title: "Descrição",
      dataIndex: "descricao",
      key: "descricao",
    },
  ];
  return (
    <ErpLayout>
      <div className="flex justify-center items-center ">
        <GlobalForm>
          <div className="w-full bg-gray-50 rounded-lg p-5">
            <Space direction="vertical" size="large" className="w-full">
              <GlobalForm>
                <Form
                  form={form}
                  name="subfamilias_form"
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
                            backgroundColor: "#13290ff",
                            borderColor: "#1890ff",
                          }}
                          onClick={() => {
                            form.resetFields(); // Limpa os campos do formulário
                            setEditingsubfamilias(null); // Limpa o armazém em edição
                            setShowUpdateButton(false); // Oculta o botão "Atualizar" e exibe "Salvar"
                          }}
                        >
                          Novo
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
                              backgroundColor: "#1890ff",
                              borderColor: "#1890ff",
                            }}
                          >
                            {"Guardar"}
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
                              backgroundColor: "#1890ff",
                              borderColor: "#1890ff",
                            }}
                          >
                            Atualizar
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
                            backgroundColor: "#1890ff",
                            borderColor: "#1890ff",
                          }}
                        >
                          Anular
                        </Button>
                      </Form.Item>
                      <Form.Item>
                        <Button
                          type="primary"
                          icon={<PrinterOutlined />}
                          htmlType="submit"
                          style={{
                            borderRadius: "6px",
                            backgroundColor: "#1890ff",
                            borderColor: "#1890ff",
                          }}
                        >
                          Imprimir
                        </Button>
                      </Form.Item>
                    </div>
                  </div>

               
              <Space direction="vertical" size="large" className="w-full">
              

               
                <div className='w-full flex justify-start'>
             
                </div>
                   
                  {/* Campo 'codigo' preenchido automaticamente e somente leitura */}
                  <Form.Item
                    name="codigo"
                    label="Código"
                  
                  >
                    <Input
                      placeholder="Código será gerado automaticamente"
                      size="large"
                      
                    />
                  </Form.Item>

                  <Form.Item
                    name="familia_codigo"
                    label="Família"
                    
                  >
                    <Select placeholder="Selecione uma família" size="large">
                      {familias.map((familia) => (
                        <Select.Option key={familia.id} value={familia.id}>
                          {familia.nome}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="nome"
                    label="Subfamília"
                    rules={[{ required: true, message: "Por favor, insira o nome da subfamília!" }]}
                  >
                    <Input placeholder="Digite o nome da subfamília" size="large" />
                  </Form.Item>

               
               
              </Space>
                      
                </Form>
              </GlobalForm>
            </Space>

            <div></div>
          </div>
          <div className=" bg-slate-50 rounded-lg p-5">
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
                      title: "Código",
                      dataIndex: "codigo",
                      key: "codigo",
                      
                    },
                    {
                      title: "Subfamília",
                      dataIndex: "nome",
                      key: "nome",
                    
                    },
                 
                 
                  ]}
                  dataSource={filteredData}
                  rowKey="codigo"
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
        </GlobalForm>
      </div>
    </ErpLayout>
  );
}
