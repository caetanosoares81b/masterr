import React, { useState, useEffect } from "react";
import { Table, Modal, Form, Input, Select, Space, Typography, Row, Col, message, Spin, Button } from "antd";
import { DeleteOutlined, EditFilled } from "@ant-design/icons";
import { jwtDecode } from "jwt-decode";


const { Title } = Typography;
const { Option } = Select;

interface ClientData {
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

const ClientManagement: React.FC = () => {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingClient, setEditingClient] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [fetching, setFetching] = useState<boolean>(true); // Novo estado para indicar carregamento inicial
  const [nextCodigo, setNextCodigo] = useState<string>("");
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE

  useEffect(() => {
    const fetchNextCodigo = async () => {
      try {
        const response = await fetch(`${URL_BASE}/clientes/next-codigo`);
        const data = await response.json();
        setNextCodigo(data.codigo);
        console.log(nextCodigo)
      } catch (error) {
        message.error('Erro ao buscar próximo código.');
      }
    };

    fetchNextCodigo();
  }, []);
  // Decodifica o token para obter o userId e busca os clientes
  useEffect(() => {
    const token = localStorage.getItem("user");
    if (!token) {
      message.error("Token não encontrado.");
      setFetching(false); // Para o indicador de carregamento ao ocorrer erro
      return;
    }

    try {
      const payload: any = jwtDecode(token);
      setUserId(payload.id);
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
      message.error("Erro ao decodificar o token. Faça login novamente.");
      setFetching(false); // Para o indicador de carregamento ao ocorrer erro
    }
  }, []);

  // Função para buscar a lista de clientes
  const fetchClients = async () => {
    if (!userId) return;

    try {
      setFetching(true); // Inicia o carregamento
      const token = localStorage.getItem("user");
      const response = await fetch(`${URL_BASE}/clientes/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar clientes');
      }

      const data = await response.json();
      const mappedClients: ClientData[] = data.map((client: any) => ({
        key: client.id,
        codigo: client.codigo,
        nome: client.nome,
        provincia: client.provincia,
        distrito: client.distrito,
        bairro: client.bairro,
        numero: client.numero,
        nuit: client.nuit,
        telefone1: client.telefone1,
        telefone2: client.telefone2,
        email: client.email,
        tipo_pagamento: client.tipo_pagamento,
        forma_pagamento: client.forma_pagamento,
        user_id: client.user_id,
        created_at: client.created_at,
        updated_at: client.updated_at,
      }));

      setClients(mappedClients);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      message.error('Erro ao buscar clientes. Tente novamente.');
    } finally {
      setFetching(false); // Finaliza o carregamento
    }
  };

  useEffect(() => {
    if (userId) fetchClients();
  }, [userId]);

  const handleEdit = (client: ClientData) => {
    setEditingClient(client);
    setIsModalVisible(true);
  };

  const handleDelete = async (key: number) => {
    const token = localStorage.getItem("user");
    if (!token) {
      message.error("Token não encontrado.");
      return;
    }

    try {
      const response = await fetch(`${URL_BASE}/clientes/${key}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao excluir cliente');
      }

      setClients(clients.filter(client => client.key !== key));
      message.success('Cliente excluído com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir cliente:', error);
      message.error('Erro ao excluir cliente. Tente novamente.');
    }
  };

  const handleOk = async (values: ClientData) => {
    setLoading(true);
    const token = localStorage.getItem("user");
    if (!token || !userId) {
      message.error("Token ou ID de usuário não encontrado.");
      setLoading(false);
      return;
    }

    try {
      const url = editingClient ? `${URL_BASE}/clientes/${editingClient.key}` : `${URL_BASE}/clientes`;
      const method = editingClient ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ ...values, user_id: userId }),
      });

      if (!response.ok) {
        throw new Error('Erro ao salvar cliente');
      }

      const data = await response.json();
      if (editingClient) {
        setClients(clients.map(client => (client.key === editingClient.key ? { ...values, key: editingClient.key } : client)));
        message.success('Cliente atualizado com sucesso!');
      } else {
        setClients([...clients, { ...values, key: data.id }]);
        message.success('Cliente cadastrado com sucesso!');
      }

      setIsModalVisible(false);
      setEditingClient(null);
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      message.error('Erro ao salvar cliente. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingClient(null);
  };

  return (
    <div>
      <Title level={4}>Lista de Clientes</Title>
      {fetching ? ( // Indicador de carregamento enquanto os dados são buscados
        <Spin tip="Carregando clientes..." style={{ display: "block", marginTop: 20 }} />
      ) : (
        <Table dataSource={clients} rowKey="key" style={{ marginTop: 16 }}>
          <Table.Column title="Código" dataIndex="codigo" />
          <Table.Column title="Nome" dataIndex="nome" />
          <Table.Column title="Província" dataIndex="provincia" />
          <Table.Column title="Email" dataIndex="email" />
          <Table.Column title="Tipo de Pagamento" dataIndex="tipo_pagamento" />
          <Table.Column title="Forma de Pagamento" dataIndex="forma_pagamento" />
          <Table.Column
            title="Ações"
            render={(_, record: ClientData) => (
              <Space size="middle">
                <Button onClick={() => handleEdit(record)}><EditFilled /> Editar</Button>
                <Button onClick={() => handleDelete(record.key)}><DeleteOutlined /> Excluir</Button>
              </Space>
            )}
          />
        </Table>
      )}

      <Modal
        title={editingClient ? "Editar Cliente" : "Adicionar Cliente"}
        visible={isModalVisible}
        footer={null}
        onCancel={handleCancel}
        width="80%"
      >
        <Form
          initialValues={editingClient || {}}
          onFinish={handleOk}
          layout="vertical"
        >
          <Row gutter={16}>
            <Col span={8}>
            <Form.Item label="Código">
        <Input value={nextCodigo} disabled />
          </Form.Item>
        <Form.Item label="Nome" name="nome" rules={[{ required: true, message: 'Por favor, insira o nome do cliente' }]}>
            <Input />
      </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="nome" label="Nome" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="email" label="Email" rules={[{ type: 'email', required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="bairro" label="Bairro">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="numero" label="Número">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="nuit" label="NUIT">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="telefone1" label="Telefone 1" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="telefone2" label="Telefone 2">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="tipo_pagamento" label="Tipo de Pagamento">
                <Select>
                  <Option value="Pronto pagamento">Pronto pagamento</Option>
                  <Option value="30 dias">30 dias</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="forma_pagamento" label="Forma de Pagamento">
                <Select>
                  <Option value="Depósito">Depósito</Option>
                  <Option value="Cartão">Cartão</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Salvar
            </Button>
            <Button style={{ marginLeft: '8px' }} onClick={handleCancel}>
              Cancelar
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ClientManagement;
