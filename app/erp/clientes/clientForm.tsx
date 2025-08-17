"use client";

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Row, Col, Card, message, Spin, Table, Space, Divider } from 'antd';
import { jwtDecode } from 'jwt-decode';
import { GlobalForm } from '@/components/formBg';

const { Option } = Select;
const provinciasDeMocambique = [
  'Cabo Delgado', 'Gaza', 'Inhambane', 'Manica', 'Maputo', 'Maputo Cidade',
  'Nampula', 'Niassa', 'Sofala', 'Tete', 'Zambézia'
];

interface DecodedToken {
  id: number;
}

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
  credito?: string; // Adicionado campo Limite de Crédito
}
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
import { CloseOutlined, DeleteOutlined, EditOutlined, FilePdfFilled, PlusOutlined, PrinterOutlined, SaveOutlined } from "@ant-design/icons";


const ClienteForm: React.FC = () => {
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [nextCode, setNextCode] = useState<string>(''); // Estado para armazenar o próximo código
  const [clients, setClients] = useState<ClientData[]>([]);
  const [fetching, setFetching] = useState<boolean>(true); // Novo estado para indicar carregamento inicial

  useEffect(() => {
    const token = localStorage.getItem('user');
    if (token) {
      try {
        const decoded = jwtDecode<DecodedToken>(token);
        if (decoded && decoded.id) {
          setUserId(decoded.id);
        } else {
          message.error("Erro de autenticação. Por favor, faça login novamente.");
        }
      } catch (error) {
        message.error("Erro de autenticação. Por favor, faça login novamente.");
      }
    } else {
      message.error("Token não encontrado. Por favor, faça login.");
    }
  }, []);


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

  // Função para buscar o próximo código de cliente
  const fetchNextCode = async () => {
    try {
      const response = await fetch(`${URL_BASE}/next-codigo`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setNextCode(data.nextCode);
        form.setFieldsValue({ codigo: data.nextCode });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao obter o próximo código de cliente.');
      }
    } catch (error: any) {
      message.error(`Erro ao obter o próximo código de cliente: ${error.message || 'Tente novamente.'}`);
    }
  };

  // Função de submissão do formulário
  const onFinish = async (values: ClientFormValues) => {
    setLoading(true);
    try {
      if (!userId) {
        message.error("ID do usuário não encontrado.");
        setLoading(false);
        return;
      }
      const token = localStorage.getItem('token');
      if (!token) {
        message.error("Token de autenticação não encontrado.");
        setLoading(false);
        return;
      }
      const clientData = { ...values, user_id: userId, codigo: nextCode };
      const response = await fetch(`${URL_BASE}/clientes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(clientData),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao cadastrar cliente');
      }
      console.log(clientData)
      message.success('Cliente cadastrado com sucesso!');
      form.resetFields();
      fetchNextCode(); // Atualiza o próximo código após o cadastro
      
    } catch (error: any) {
      message.error(`Erro ao cadastrar cliente: ${error.message || 'Tente novamente.'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchNextCode();
    }
  }, [userId]);

  return (
    <GlobalForm>
      <div>
     
     
      <Card>
      <div className='w-full flex justify-start gap-5'>
         <Form.Item>
    
          <Button
          type="primary" icon={<FilePdfFilled />}
            htmlType="submit"
          
            style={{ borderRadius: '6px', backgroundColor: '#1890ff', borderColor: '#1890ff' }}
          >
            Novo
          </Button>
          </Form.Item>
                
          <Form.Item>
                
                <Button
                type="primary" icon={<SaveOutlined />}
                  htmlType="submit"
                  
                  style={{ borderRadius: '6px', backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                >
                  { "Guardar"}
                </Button>
              </Form.Item>
          <Form.Item>
          
          <Button
          type="primary" icon={<CloseOutlined/>}
            htmlType="submit"
        
            style={{ borderRadius: '6px', backgroundColor: '#1890ff', borderColor: '#1890ff' }}
          >
            Anular
          </Button>
          </Form.Item>
          <Form.Item>
          
          <Button
          type="primary" icon={<PrinterOutlined/>}
            htmlType="submit"
            style={{ borderRadius: '6px', backgroundColor: '#1890ff', borderColor: '#1890ff' }}
          >
            Imprimir
          </Button>
          </Form.Item>
          </div>
          <Divider/>
        <Spin spinning={loading}>
          <Form
            form={form}
            name="cliente_form"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
            initialValues={{ credito: '1000000.00' }} // Valor padrão atualizado
          >
            <Divider orientation='left' orientationMargin={0}>Dados do Cliente</Divider>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item label="Código" name="codigo">
                  <Input value={nextCode} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="Nome"
                  name="nome"
                  rules={[{ required: true, message: 'Por favor insira o nome!' }]}
                >
                  <Input placeholder="Digite o nome do cliente" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="NUIT" name="nuit">
                  <Input placeholder="Digite o NUIT" />
                </Form.Item>
              </Col>
              
            </Row>
            <Divider orientation='left' orientationMargin={0}>Morada</Divider>

            <Row gutter={16}>
              
              <Col span={6}>
                <Form.Item
                  label="Província"
                  name="provincia"
                  rules={[{ required: true, message: 'Por favor selecione a província!' }]}
                >
                  <Select placeholder="Selecione a província">
                    {provinciasDeMocambique.map((provincia) => (
                      <Option key={provincia} value={provincia}>
                        {provincia}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="Distrito/Cidade" name="distrito">
                  <Input placeholder="Digite o distrito ou cidade" />
                </Form.Item>
              </Col>
            
              <Col span={6}>
                <Form.Item label="Bairro/Av/Rua" name="bairro">
                  <Input placeholder="Digite o bairro/avenida/rua" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="Número" name="numero">
                  <Input placeholder="Número" />
                </Form.Item>
              </Col>
              
            </Row>
            <Divider orientation='left' orientationMargin={0}>Contactos</Divider>
           

            <Col span={6}>
                <Form.Item
                  label="Telefone 1"
                  name="telefone1"
                  rules={[{ required: true, message: 'Por favor insira o telefone 1!' }]}
                >
                  <Input placeholder="Digite o telefone 1" />
                </Form.Item>
              </Col>
           
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item label="Telefone 2" name="telefone2">
                  <Input placeholder="Digite o telefone 2 (opcional)" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[{ type: 'email', message: 'Por favor insira um email válido!' }]}
                >
                  <Input placeholder="Digite o email do cliente" />
                </Form.Item>
              </Col>
             
            </Row>


<Divider orientation='left' orientationMargin={0}>Formas de Pagamentos</Divider>
<div className='grid grid-cols-3'>
                <Form.Item label="Tipo de Pagamento" name="tipo_pagamento">
                  <Select placeholder="Selecione o tipo de pagamento">
                    <Option value="Pronto pagamento">Pronto pagamento</Option>
                    <Option value="15 dias">15 dias</Option>
                    <Option value="30 dias">30 dias</Option>
                    <Option value="45 dias">45 dias</Option>
                  </Select>
                </Form.Item>
             
          
                <Form.Item label="Forma de Pagamento" name="forma_pagamento">
                  <Select placeholder="Selecione a forma de pagamento">
                    <Option value="Numerário">Numerário</Option>
                    <Option value="Cartão">Cartão</Option>
                    <Option value="Transferência">Transferência</Option>
                    <Option value="Depósito">Depósito</Option>
                  </Select>
                </Form.Item>
             
                <Form.Item
                  label="Limite de Credito"
                  name="credito"
               
                >
                  <Input placeholder="Limite de credito" />
                </Form.Item>
</div>
          </Form>
        </Spin>
      </Card>
      </div>
<div className=' bg-gray-50 w-[30%] rounded-md p-5'>
      {fetching ? ( // Indicador de carregamento enquanto os dados são buscados
        <Spin tip="Carregando clientes..." style={{ display: "block", marginTop: 20 }} />
      ) : (
        <Table dataSource={clients} rowKey="key" style={{ marginTop: 16 }}>
          <Table.Column title="Código" dataIndex="codigo" />
          <Table.Column title="Nome" dataIndex="nome" />
   
          
        </Table>
      )}
</div>
    </GlobalForm>
  );
};

export default ClienteForm;