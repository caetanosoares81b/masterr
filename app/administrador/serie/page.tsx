/** @format */

"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
  CloseOutlined,
  EditOutlined,
  FilePdfFilled,
  PrinterOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  Button,
  Form,
  Space,
  message,
  Table,
  Input,
  Spin,
  Switch,
  Menu,
} from "antd";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { decode } from "jsonwebtoken";
import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import PermissionValidator from "@/components/validator";

// Add permission structure to the decoded token interface
interface DecodedToken {
  permission: any;
  empresa_id: any;
  isAdmin: boolean;
  admin_id: any;
  plano: any;
  empresa: any;
  id: string;
  perfil: string;
  email: string;
  exp: number;
  nome: string;
  posicao: string;
  empresas: string; // String JSON, ex: '["Empresa A", "Empresa C"]'
  permissions?: {
    series?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    }
  }
}

const Serie = () => {
  const [form] = Form.useForm();
  const [series, setSeries] = useState<any[]>([]);
  const [seriesEmVigor, setSeriesEmVigor] = useState<any[]>([]);
  const [editingSerie, setEditingSerie] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedSerie, setSelectedSerie] = useState<any>();
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [initial, setInitial] = useState<string>("");
  const [filteredData, setFilteredData] = useState(series);

  // New state to hold permission flags for series
  const [permissions, setPermissions] = useState<{ create: boolean; edit: boolean; view: boolean }>({
    create: false,
    edit: false,
    view: false,
  });

  // Add permission states
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          setUser(decodedUser.nome);
          // Set permissions if available
          if (decodedUser.permission?.series) {
            setPermissions(decodedUser.permission.series);
          }
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  // Função para manipular a pesquisa
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    setFilteredData(
      series.filter(
        ({ codigo, descricao }) =>
          codigo.toLowerCase().includes(lowerCaseValue) ||
          descricao.toLowerCase().includes(lowerCaseValue)
      )
    );
  };

  // Extrair o userId e demais dados e também atualizar as permissões
  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    
    if (!token) return;
  
    try {
      const decodedUser: DecodedToken = decode(token) as DecodedToken;
      console.log(decodedUser);
  
      if (decodedUser.isAdmin && companyData) {
        const companyDataJson = JSON.parse(companyData);
        // Set full permissions for admin
        setPermissionCreate(true);
        setPermissionEdit(true);
        setPermissionView(true);
        setUserId(null);
        setUser("admin");
        setCompanyId(companyDataJson.id);
        setPrintData(companyDataJson);
        return;
      }
  
      if (decodedUser.permissions?.series) {
        const { create, edit, view } = decodedUser.permissions.series;
        
        // Update permissions (preserving true values)
        setPermissionCreate(prev => prev || !!create);
        setPermissionEdit(prev => prev || !!edit);
        setPermissionView(prev => prev || !!view);
  
        setUser(decodedUser.nome);
        setUserId(decodedUser.id);
        setCompanyId(decodedUser.empresa_id);
        setPrintData(decodedUser.empresa);
      }
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
    }
  }, []);

  // Função para carregar os armazéns do backend com base no userId
  const loadSerie = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/serieStatus/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao carregar as séries");
      const data = await response.json();

      const sortedData = data.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'

      // Atualizando os estados com os dados ordenados
      setSeries(data);
      setFilteredData(sortedData); // Inicializa o estado filtrado com todos os dados
    } catch (error) {
      console.error("Erro ao carregar as séries:", error);
      message.error("Erro ao carregar as séries.");
    } finally {
      setLoading(false);
    }
  };

  const loadSeriesEmVigor = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(
        `${URL_BASE}/serieEmVigor/empresa/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }
      );
      if (response.status === 404) {
        // Se não houver séries em vigor, defina um array vazio ou faça outra ação apropriada.
        setSeriesEmVigor([]);
        return;
      }
      if (!response.ok) {
        throw new Error("Erro ao carregar as séries em vigor");
      }
      const data = await response.json();

      console.log(data);
      setSeriesEmVigor(data);
    } catch (error) {
      console.error("Erro ao carregar as séries em vigor:", error);
      message.error("Erro ao carregar as séries em vigor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSerie();
    loadSeriesEmVigor();
  }, [companyId]);

  const onFinish = async (values: any) => {
    console.log("id " + companyId);
    console.log(`user id ${userId}`);
    const SerieData = { ...values, userId: userId, empresa_id: companyId }; // Incluindo user_id
    setLoading(true);
    try {
      const response = editingSerie
        ? await fetch(`${URL_BASE}/serie/${editingSerie.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(SerieData),
          })
        : await fetch(`${URL_BASE}/criarSeries`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(SerieData),
          });
      if (response.status === 400 && response.ok === false) {
        const responseData = await response.json();
        message.error(`${responseData.error}`);
        return;
      }
      if (!response.ok) {
        const errorData = await response.json(); // Lê a mensagem de erro do backend
        console.error("Erro do backend:", errorData);
        throw new Error(errorData.message || "Erro ao salvar o Serie");
      }

      message.success(
        editingSerie
          ? "Serie atualizado com sucesso!"
          : "Serie cadastrado com sucesso!"
      );
      setEditingSerie(null);
      setIsModalVisible(false);
      form.resetFields();
      loadSerie();
    } catch (error: any) {
      console.error("Erro ao salvar o Serie:", error.message);
      message.error(error.message); // Exibe a mensagem de erro do backend no frontend
    } finally {
      setLoading(false);
    }
  };
  const codigo_Serie = selectedSerie?.id || "";
  // Função para excluir o Serie
  const deleteSerie = async (id: string) => {
    setLoading(true);
    const isCurrentSerieEmVigor = seriesEmVigor.some(
      (item: any) => item?.serie?.id === id
    );
    if (isCurrentSerieEmVigor)
      return message.error("Não pode eliminar serie em vigor.");
    try {
      const response = await fetch(`${URL_BASE}/series/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao excluir o Serie");
      message.success("Serie excluído com sucesso!");
      loadSerie();
    } catch (error) {
      console.error("Erro ao excluir o Serie:", error);
      message.error("Erro ao excluir o Serie.");
    } finally {
      setLoading(false);
    }
  };
  const checkCodigoExists = (codigo: string) => {
    return series.some((Serie) => Serie.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };
  const editSerie = (record: any) => {
    setEditingSerie(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };


 const handleUseSerieEmVigor = async () => {
        if (!selectedSerie) {
            return message.error("Selecione uma série para usar em vigor.");
        }
       setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/serieEmVigor`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
              },
              body: JSON.stringify({
                serie_id: selectedSerie.id,
                empresa_id: companyId,
              }),
            });
            if (!response.ok) {
              const errorData = await response.json();
              console.error("Erro do backend:", errorData);
              throw new Error(errorData.message || "Erro ao inserir serie em vigor");
            }
      
            message.success("Serie em vigor atualizada com sucesso!");
             loadSeriesEmVigor();
        } catch (error: any) {
          console.error("Erro ao inserir serie em vigor:", error.message);
          message.error(error.message);
        } finally {
          setLoading(false);
        }
  };


 const handleToggleStatus = async (id: string, currentStatus: boolean) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/atualizarStatusSerie/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                   Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
                body: JSON.stringify({ status: !currentStatus }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Erro ao atualizar o status da série:', errorData);
                throw new Error(errorData.message || 'Erro ao atualizar o status da série.');
            }


            message.success(`Status da série atualizado com sucesso para ${!currentStatus ? 'Ativo' : 'Inativo'}!`);
             loadSerie()


        } catch (error: any) {
            console.error('Erro ao atualizar o status da série:', error.message);
            message.error(error.message);
        } finally {
            setLoading(false);
        }
    };

  // Add this right before the return statement
  const disableButtons = {
    new: !permissionCreate,
    save: !permissionCreate,
    update: !permissionEdit,
    cancel: !permissionCreate,
    print: !permissionView
  };

  return (
    <AdminLayout>
      <div className="flex justify-center items-center ">
        <GlobalForm>
          <div className="w-full flex bg-gray-50 rounded-lg p-5">
            <div className="w-[75%] pr-4">
              <Space direction="vertical" size="large" className="w-full">
                <GlobalForm>
                  <Form
                    form={form}
                    name="Serie_form"
                    layout="vertical"
                    onFinish={onFinish}
                    className="flex flex-col gap-5"
                  >
                    <div className="p-5">
                      <div className="w-full flex justify-start gap-5">
                        <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
                          {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
                            <>
                              <Form.Item>
                                <Button
                                  type="primary"
                                  icon={<FilePdfFilled />}
                                  disabled={disableNew}
                                  style={{
                                    borderRadius: "6px",
                                    backgroundColor: "#13290f",
                                    borderColor: "#1890ff",
                                  }}
                                  onClick={() => {
                                    form.resetFields(); // Limpa os campos do formulário
                                    setEditingSerie(null); // Limpa o Serie em edição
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
                                    disabled={disableSave}
                                    style={{
                                      borderRadius: "6px",
                                      backgroundColor: "#1890ff",
                                      borderColor: "#1890ff",
                                    }}
                                  >
                                    Guardar
                                  </Button>
                                </Form.Item>
                              ) : (
                                <Form.Item>
                                  <Button
                                    type="primary"
                                    icon={<EditOutlined />}
                                    htmlType="submit"
                                    disabled={disableUpdate}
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
                                  onClick={handleUseSerieEmVigor}
                                 
                                  style={{
                                    borderRadius: "6px",
                                    backgroundColor: "#1890ff",
                                    borderColor: "#1890ff",
                                  }}
                                >
                                  Usar Série em Vigor
                                </Button>
                              </Form.Item>
                              <Form.Item>
                                <Button
                                  type="primary"
                                  icon={<CloseOutlined />}
                                  disabled={disableCancel}
                                  onClick={() => deleteSerie(codigo_Serie)}
                                  style={{
                                    borderRadius: "6px",
                                    backgroundColor: "#1890ff",
                                    borderColor: "#1890ff",
                                  }}
                                >
                                  Anular
                                </Button>
                              </Form.Item>
                            </>
                          )}
                        </PermissionValidator>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-10">
                      <Form.Item
                        name="ano"
                        label="Ano da Série"
                        rules={[
                          {
                            required: true,
                            message: "Por favor, insira o ano da série.",
                          },
                        ]}
                      >
                        <Input
                          type="number"
                          placeholder="Digite o ano da série"
                          onChange={(e) => {
                            const ano = e.target.value;
                            if (ano) {
                              const dataFim = `${ano}-12-31`;
                              form.setFieldsValue({ data_fim: dataFim });
                            }
                          }}
                        />
                      </Form.Item>

                      <Form.Item
                        name="descricao"
                        label="Descrição"
                        rules={[
                          {
                            required: true,
                            message: "Por favor, insira a descrição da série.",
                          },
                        ]}
                      >
                        <Input placeholder="Digite a descrição da série" />
                      </Form.Item>

                      <Form.Item
                        name="data_inicio"
                        label="Data de Início"
                        rules={[
                          {
                            required: true,
                            message: "Por favor, insira a data de início.",
                          },
                        ]}
                      >
                        <Input
                          type="date"
                          placeholder="Selecione a data de início"
                        />
                      </Form.Item>

                      <Form.Item
                        name="data_fim"
                        label="Data de Fim"
                        rules={[
                          {
                            required: true,
                            message: "Por favor, insira a data de fim.",
                          },
                        ]}
                      >
                        <Input
                          type="date"
                          disabled
                          placeholder="Data de fim automática"
                        />
                      </Form.Item>
                    </div>
                  </Form>
                </GlobalForm>
              </Space>
            </div>

            <div className="w-[25%] pl-4">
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
                     rowClassName={(record) =>
                           seriesEmVigor.some((item:any) => item?.serie?.id === record.id)
                             ? "serie-em-vigor-row"
                              : ""
                           }
                    columns={[
                      {
                        title: "Ano da Serie",
                        dataIndex: "ano",
                        key: "ano",
                      },
                      {
                        title: "Descrição",
                        dataIndex: "descricao",
                        key: "descricao",
                      },
                      {
                            title: 'Status',
                            dataIndex: 'status',
                            key: 'status',
                            render: (status: boolean, record: any) => (
                                <Switch
                                    checked={status}
                                    onChange={() => handleToggleStatus(record.id, status)}
                                />
                            ),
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
                        editSerie(record);
                         setShowUpdateButton(true);
                        setSelectedSerie(record);
                      },
                    })}
                  />
                )}
              </Space>
            </div>
          </div>
        </GlobalForm>
      </div>
    </AdminLayout>
  );
};
export default Serie;