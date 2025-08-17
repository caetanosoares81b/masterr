"use client";

import { Form, Input, Button, Modal, message, Table, Row, Col, Card, Select, DatePicker } from "antd";
import { useState, useEffect } from "react";
import SuperAdminLayout from "@/components/admin/superAdmin";
import dayjs from "dayjs";
import type { Dayjs } from 'dayjs';

interface SuperAdmin {
  id: number;
  nome_completo: string;
  apelido: string;
  contacto: string;
  email: string;
  empresa: string;
  estado_utilizador: string;
  data_validade?: string;
}

interface Plano {
  id: number;
  nome: string;
  preco_mensal: number;
  preco_anual: number;
  espaco: number;
  empresas: number;
  utilizadores: number;
  assistencias_mes: number;
  funcionalidades: string;
}

interface FormValues extends Omit<SuperAdmin, 'data_validade'> {
  data_validade?: Dayjs;
}

const SuperAdminPage = () => {
  const [form] = Form.useForm();
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [admin, setadmin] = useState<SuperAdmin[]>([]);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingSuperAdmin, setEditingSuperAdmin] = useState<SuperAdmin | null>(null);
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  useEffect(() => {
    fetchadmin();
    fetchPlanos();
  }, []);

  const fetchadmin = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/admin/$`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });

      const data: SuperAdmin[] = await response.json();
      setadmin(data);
    } catch (error) {
      console.error("Erro ao carregar superadministradores:", error);
    }
    setLoading(false);
  };

  const fetchPlanos = async () => {
    try {
      const response = await fetch(`${URL_BASE}/planos`,{
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) {
        throw new Error('Erro ao buscar planos');
      }
      const data = await response.json();
      setPlanos(data);
    } catch (error) {
      console.error('Erro ao buscar planos:', error);
      message.error('Erro ao carregar os planos');
    }
  };

  const handleSubmit = async (values: FormValues) => {
    try {
      const dataValidade = values.data_validade?.toDate().toISOString().split('T')[0] || null;

      const method = editingSuperAdmin ? "PUT" : "POST";
      const url = editingSuperAdmin ? `${URL_BASE}/admin/${editingSuperAdmin.id}` : `${URL_BASE}/admin`;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
        body: JSON.stringify({
          ...values,
          data_validade: dataValidade,
        }),
      });

      if (response.ok) {
        message.success(`Superadministrador ${editingSuperAdmin ? "atualizado" : "criado"} com sucesso!`);
        form.resetFields();
        setIsModalVisible(false);
        fetchadmin();
      } else {
        message.error("Erro ao salvar o superadministrador.");
      }
    } catch (error) {
      message.error("Não foi possível salvar o superadministrador. Tente novamente.");
      console.error("Erro ao salvar o superadministrador:", error);
    }
  };

  const handleEditSuperAdmin = (superAdmin: SuperAdmin) => {
    const formData = {
      ...superAdmin,
      data_validade: superAdmin.data_validade ? dayjs(superAdmin.data_validade) : undefined,
    };
    setEditingSuperAdmin(superAdmin);
    form.setFieldsValue(formData);
    setIsModalVisible(true);
  };

  const handleDeleteSuperAdmin = async (id: number) => {
    try {
      const response = await fetch(`${URL_BASE}/admin/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });

      if (response.ok) {
        message.success("Superadministrador removido com sucesso!");
        fetchadmin();
      } else {
        message.error("Erro ao remover o superadministrador.");
      }
    } catch (error) {
      message.error("Erro ao remover o superadministrador.");
      console.error("Erro ao excluir o superadministrador:", error);
    }
  };

  const columns = [
    { title: "Nome Completo", dataIndex: "nome_completo", key: "nome_completo" },
    { title: "Apelido", dataIndex: "apelido", key: "apelido" },
    { title: "Contacto", dataIndex: "contacto", key: "contacto" },
    { title: "E-mail", dataIndex: "email", key: "email" },
    { title: "Estado do Utilizador", dataIndex: "estado_utilizador", key: "estado_utilizador" },
    {
      title: "Ações",
      key: "actions",
      render: (_: any, superAdmin: SuperAdmin) => (
        <div>
          <Button onClick={() => handleEditSuperAdmin(superAdmin)} type="link">
            Editar
          </Button>
          <Button onClick={() => handleDeleteSuperAdmin(superAdmin.id)} type="link" danger>
            Remover
          </Button>
        </div>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <div style={{ padding: '20px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', marginBottom: '20px' }}>Gerenciamento de Superadministradores</h1>

        <Row justify="end" style={{ marginBottom: '20px' }}>
          <Button type="primary" onClick={() => setIsModalVisible(true)}>Criar Novo Superadministrador</Button>
        </Row>

        <Table
          columns={columns}
          dataSource={admin}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          style={{ marginBottom: '20px' }}
        />

        <Modal
          title={editingSuperAdmin ? "Editar Superadministrador" : "Criar Novo Superadministrador"}
          visible={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={null}
          destroyOnClose
          width={800}
        >
          <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
            style={{
              maxWidth: '100%',
              margin: "0 auto",
              background: "#fff",
              padding: 24,
              borderRadius: 8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          >
            <Card title="Informações Pessoais" bordered={false} style={{ marginBottom: 24 }}>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="nome_completo"
                    label="Nome Completo"
                    rules={[{ required: true, message: "Por favor, insira o nome completo" }]}
                  >
                    <Input placeholder="Digite o nome completo" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="apelido"
                    label="Apelido"
                  >
                    <Input placeholder="Digite o apelido" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="contacto"
                    label="Contacto"
                    rules={[{ required: true, message: "Por favor, insira o contacto" }]}
                  >
                    <Input placeholder="Digite o contacto" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="email"
                    label="E-mail"
                    rules={[
                      { required: true, message: "Por favor, insira o e-mail" },
                      { type: "email", message: "Por favor, insira um e-mail válido" },
                    ]}
                  >
                    <Input placeholder="Digite o e-mail" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="senha"
                    label="Senha"
                    rules={[{ required: true, message: "Por favor, insira a senha" }]}
                  >
                    <Input.Password placeholder="Digite a senha" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="Informações da Empresa" bordered={false} style={{ marginBottom: 24 }}>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="empresa"
                    label="Empresa"
                  >
                    <Input placeholder="Digite o nome da empresa" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="endereco_provincia"
                    label="Endereço - Província"
                  >
                    <Input placeholder="Digite a província" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="endereco_distrito"
                    label="Endereço - Distrito"
                  >
                    <Input placeholder="Digite o distrito" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="endereco_localizacao"
                    label="Endereço - Localização"
                  >
                    <Input placeholder="Digite a localização" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="pacote"
                    label="Pacote"
                    rules={[{ required: true, message: "Por favor, selecione o pacote" }]}
                  >
                    <Select placeholder="Selecione o pacote">
                      {planos.map((plano) => (
                        <Select.Option key={plano.id} value={plano.id}>
                          {plano.nome}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="estado_utilizador"
                    label="Estado do Utilizador"
                    rules={[{ required: true, message: "Por favor, selecione o estado do utilizador" }]}
                  >
                    <Select placeholder="Selecione o estado">
                      <Select.Option value="Ativo">Ativo</Select.Option>
                      <Select.Option value="Desativo">Desativo</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="data_validade"
                    label="Data de Validade"
                    rules={[{ required: true, message: "Por favor, selecione a data de validade" }]}
                  >
                    <DatePicker 
                      style={{ width: '100%' }} 
                      placeholder="Selecione a data de validade"
                      format="YYYY-MM-DD"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Button type="primary" htmlType="submit" style={{ width: '100%' }} loading={loading}>
              Salvar
            </Button>
          </Form>
        </Modal>
      </div>
    </SuperAdminLayout>
  );
};

export default SuperAdminPage;
