"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { Tabs, Form, Input, Button, Row, Col, Table, Space, message, Spin, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

const { TabPane } = Tabs;

const CategoryForm = () => {
  const [form] = Form.useForm();
  const [editingCategory, setEditingCategory] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE

  // Função para buscar categorias
  const fetchCategories = async () => {
    setLoadingData(true);
    try {
      const response = await fetch(`${URL_BASE}/categories`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao buscar categorias.");
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
      message.error("Erro ao carregar a lista de categorias.");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Função para salvar ou atualizar categorias
  const handleSaveCategory = async (values: any) => {
    setLoadingAction(true);
    try {
      const response = selectedCategory
        ? await fetch(`${URL_BASE}/categories/${selectedCategory.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          })
        : await fetch(`${URL_BASE}/categories`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });

      if (!response.ok) throw new Error("Erro ao salvar a categoria.");
      message.success(selectedCategory ? "Categoria atualizada com sucesso!" : "Categoria salva com sucesso!");
      form.resetFields();
      setEditingCategory(false);
      setSelectedCategory(null);
      fetchCategories();
    } catch (error) {
      console.error("Erro ao salvar a categoria:", error);
      message.error("Erro ao salvar a categoria.");
    } finally {
      setLoadingAction(false);
    }
  };

  // Função para excluir categoria
  const handleDeleteCategory = async (id: number) => {
    setLoadingAction(true);
    try {
      const response = await fetch(`${URL_BASE}/categories/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao excluir categoria.");
      message.success("Categoria excluída com sucesso!");
      fetchCategories();
    } catch (error) {
      console.error("Erro ao excluir categoria:", error);
      message.error("Erro ao excluir a categoria.");
    } finally {
      setLoadingAction(false);
    }
  };

  // Configuração das colunas da tabela
  const columns = [
    {
      title: "Código",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "Descrição",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Ações",
      key: "actions",
      render: (_: any, record: { id: number; }) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              form.setFieldsValue(record);
              setSelectedCategory(record);
              setEditingCategory(true);
            }}
          >
            Editar
          </Button>
          <Popconfirm
            title="Tem certeza que deseja excluir esta categoria?"
            onConfirm={() => handleDeleteCategory(record.id)}
            okText="Sim"
            cancelText="Não"
          >
            <Button type="link" icon={<DeleteOutlined />} danger>
              Excluir
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <ErpLayout>
      <div style={{ padding: "20px", background: "#f0f2f5" }}>
        <Tabs
          defaultActiveKey="1"
          tabBarStyle={{
            fontWeight: "bold",
            fontSize: "16px",
            background: "#fff",
            borderRadius: "8px 8px 0 0",
            padding: "10px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
            marginBottom: "20px",
          }}
        >
          <TabPane tab={<span style={{ fontSize: "18px" }}>🆕 Novo</span>} key="1">
            <div
              style={{
                maxWidth: "600px",
                margin: "auto",
                padding: "30px",
                background: "#fff",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              }}
            >
              <Form form={form} layout="vertical" onFinish={handleSaveCategory}>
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Form.Item
                      label="Código"
                      name="code"
                      rules={[
                        { required: true, message: "Por favor, insira o código!" },
                        { min: 3, message: "O código deve ter pelo menos 3 caracteres!" },
                      ]}
                    >
                      <Input placeholder="Digite o código" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label="Descrição"
                      name="description"
                      rules={[
                        { required: true, message: "Por favor, insira a descrição!" },
                        { min: 5, message: "A descrição deve ter pelo menos 5 caracteres!" },
                      ]}
                    >
                      <Input placeholder="Digite a descrição" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    style={{ width: "100%" }}
                    loading={loadingAction}
                  >
                    {editingCategory ? "Salvar Edição" : "Salvar"}
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </TabPane>

          <TabPane tab={<span style={{ fontSize: "18px" }}>📋 Listagem</span>} key="2">
            <div
              style={{
                padding: "20px",
                background: "#fff",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              }}
            >
              {loadingData ? (
                <Spin size="large" />
              ) : (
                <Table
                  dataSource={categories}
                  columns={columns}
                  rowKey="id"
                  pagination={{ pageSize: 5 }}
                  style={{ marginTop: "20px" }}
                />
              )}
            </div>
          </TabPane>
        </Tabs>
      </div>
    </ErpLayout>
  );
};

export default CategoryForm;
