"use client"
import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Row, Col, Card, Typography, Collapse, message, Spin, Table, Divider } from 'antd';
import { DownOutlined, UserOutlined, PhoneOutlined, MailOutlined, BankOutlined, PrinterOutlined, CloseOutlined, FilePdfFilled, SaveOutlined } from '@ant-design/icons';
import { jwtDecode } from 'jwt-decode';
import { GlobalForm } from '@/components/formBg';


const { Option } = Select;
const { Title } = Typography;


interface DecodedToken {
    id: number;
}

interface FornecedorFormValues {
    codigo: string;
    nome: string;
    nuit: string;
    pais?: string;
    provincia?: string;
    distrito?: string;
    bairro?: string;
    numero?: string;
    complemento?: string;
    telefone1?: string;
    telefone2?: string;
    email?: string;
    nome_banco?: string;
    numero_conta?: string;
    nib?: string;
    niub?: string;
    tipo_pagamento?: string;
    forma_pagamento?: string;
}

interface SupplierData {
    id: number;
    codigo: string;
    nome: string;
    nuit: string;
    pais?: string;
    provincia?: string;
    distrito?: string;
    bairro?: string;
    numero?: string;
    complemento?: string;
    telefone1?: string;
    telefone2?: string;
    email?: string;
    nome_banco?: string;
    numero_conta?: string;
    nib?: string;
    niub?: string;
    tipo_pagamento?: string;
    forma_pagamento?: string;
    user_id: number;
    created_at: string; // ISO string
}
const FornecedorForm: React.FC = () => {
    const [form] = Form.useForm<FornecedorFormValues>();
    const [activeKeys, setActiveKeys] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [userId, setUserId] = useState<number | null>(null);
    const [codigo, setCodigo] = useState<string>(''); // Estado para armazenar o código
    const [nextCode, setNextCode] = useState<string>(''); // Estado para armazenar o próximo código
    const [suppliers, setSuppliers] = useState<SupplierData[]>([]);
    const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
    const fetchNextCode = async () => {
        console.log(userId)
        try {
          const response = await fetch(`${URL_BASE}/fornecedorescodigo`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
            },
          });
    
          if (response.ok) {
            const data = await response.json();
            console.log("Dados Recebidos para Próximo Código:", data); // Log para depuração
            setNextCode(data.nextCodigo);
            form.setFieldsValue({ codigo: data.nextCodigo });
          } else {
            const errorData = await response.json();
            console.error('Erro na resposta do servidor ao obter próximo código:', errorData);
            throw new Error(errorData.message || 'Erro ao obter o próximo código de cliente.');
          }
        } catch (error: any) {
          console.log(error)
          console.error('Erro ao obter o próximo código:', error);
          message.error(`Erro ao obter o próximo código de cliente: ${error.message || 'Tente novamente.'}`);
        }
      };



    useEffect(() => {
        // Carregar dados do localStorage quando o componente monta
        const savedData = localStorage.getItem('fornecedorData');
        if (savedData) {
            form.setFieldsValue(JSON.parse(savedData));
        }

        // Obter o userId do token JWT
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded: DecodedToken = jwtDecode(token);
                setUserId(decoded.id);
            } catch (error) {
                console.error('Erro ao decodificar o token JWT:', error);
            }
        }

        // Buscar o próximo código ao montar o componente
        const fetchNextCodigo = async () => {
            try {
                const response = await fetch(`${URL_BASE}/fornecedorescodigo`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`, // Token JWT
                    },
                });

                if (!response.ok) {
                    throw new Error('Erro ao buscar o próximo código');
                }
                     
                const data = await response.json();
                console.log(data.nextCodigo
                )
                setCodigo(data.nextCodigo); // Atualiza o estado com o código gerado
                form.setFieldsValue({ codigo: data.codigo }); // Define o código no formulário
            } catch (error) {
                console.error('Erro ao buscar próximo código:', error);
                message.error('Erro ao buscar próximo código. Tente novamente.');
            }
        };

        fetchNextCodigo(); // Chama a função ao montar o componente
    }, [form]);

    const onFinish = async (values: FornecedorFormValues) => {
        setLoading(true);

        try {
            if (!userId) {
                throw new Error('Usuário não autenticado.');
            }

            const fornecedorData = { ...values, user_id: userId, codigo }; // Inclui o código gerado

            const response = await fetch(`${URL_BASE}/fornecedores`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
                body: JSON.stringify(fornecedorData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Erro ao cadastrar fornecedor');
            }

            const data = await response.json();
            message.success(data.message || 'Fornecedor cadastrado com sucesso!');
            localStorage.setItem('fornecedorData', JSON.stringify(values)); // Salva no localStorage após o envio
            form.resetFields(); // Limpa o formulário após o sucesso
            setCodigo(''); // Reseta o código
            
        } catch (error: any) {
            console.error('Erro ao cadastrar fornecedor:', error);
            message.error(error.message || 'Erro ao cadastrar fornecedor. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const handleCollapseChange = (key: string | string[]) => {
        const newActiveKeys = Array.isArray(key) ? key : [key];
        setActiveKeys(newActiveKeys);
    };

    useEffect(() => {
        if (userId) {
          fetchNextCode();
        }
      }, [userId]);


      const columns = [
        {
            title: "Código",
            dataIndex: "codigo",
            key: "codigo",
        },
        {
            title: "Nome",
            dataIndex: "nome",
            key: "nome",
        }
    ];
    return (
        <GlobalForm>
        <div className=' w-full'>
            <Card bordered={false} style={{ borderRadius: '8px', transition: '0.3s' }}>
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
                <Form
                    form={form}
                    name="fornecedor_form"
                    onFinish={onFinish}
                    layout="vertical"
                    initialValues={{ tipo_pagamento: 'Pronto pagamento', forma_pagamento: 'Numerário' }}
                >
                    <Collapse
                     expandIcon={({ isActive }) => <DownOutlined style={{ color: '' }} rotate={isActive ? 180 : 0} />}
                     style={{ marginBottom: '24px' }}
                        
                    >
                        {/* Informações Básicas */}
                        <div className=' p-5'>
                        <Divider orientation='left'  >dados do fornecedor</Divider>
                            <Row gutter={16}>
                                <Col xs={24} sm={12} md={8}>
                                    <Form.Item
                                        label="Código"
                                        name="codigo"
                                        rules={[{ required: true, message: 'Código é obrigatório!' }]}
                                    >
                                       <Input value={nextCode} disabled />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={8}>
                                    <Form.Item
                                        label="Nome"
                                        name="nome"
                                        rules={[{ required: true, message: 'Por favor insira o nome!' }]}
                                    >
                                        <Input placeholder="Digite o nome do fornecedor" prefix={<UserOutlined />} />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={8}>
                                    <Form.Item
                                        label="NUIT"
                                        name="nuit"
                                        rules={[{ required: true, message: 'Por favor insira o NUIT!' }]}
                                    >
                                        <Input placeholder="Digite o NUIT" prefix={<UserOutlined />} />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>

                        {/* Morada */}
                        <div className=' p-5' >
                            <Divider orientation='left'  >Morada</Divider>
                            <Row gutter={16}>
                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="País" name="pais">
                                        <Select placeholder="Selecione o país" style={{ width: '100%' }}>
                                            <Option value="Moçambique">Moçambique</Option>
                                            <Option value="Brasil">Brasil</Option>
                                            <Option value="Portugal">Portugal</Option>
                                            {/* Adicione outros países conforme necessário */}
                                        </Select>
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Província" name="provincia">
                                        <Input placeholder="Digite a província" />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Distrito/Cidade" name="distrito">
                                        <Input placeholder="Digite o distrito ou cidade" />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Bairro/Av/Rua" name="bairro">
                                        <Input placeholder="Digite o bairro/avenida/rua" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Número" name="numero">
                                        <Input placeholder="Número" />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Complemento" name="complemento">
                                        <Input placeholder="Digite o complemento (opcional)" />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>

                        {/* Contato */}
                        <div className=' p-5'>
                            <Divider orientation='left'>Contato</Divider>
                            <Row gutter={16}>
                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Telefone 1" name="telefone1">
                                        <Input placeholder="Digite o telefone 1" prefix={<PhoneOutlined />} />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Telefone 2" name="telefone2">
                                        <Input placeholder="Digite o telefone 2 (opcional)" prefix={<PhoneOutlined />} />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item
                                        label="Email"
                                        name="email"
                                        rules={[{ type: 'email', message: 'Por favor insira um email válido!' }]}
                                    >
                                        <Input placeholder="Digite o email do fornecedor" prefix={<MailOutlined />} />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>

                        {/* Dados Bancários */}
                        <div className=' p-5'>
                            <Divider orientation='left'>Dados Bancários</Divider>
                            <Row gutter={16}>
                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Nome do Banco" name="nome_banco">
                                        <Input placeholder="Digite o nome do banco" prefix={<BankOutlined />} />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Número de Conta" name="numero_conta">
                                        <Input placeholder="Digite o número de conta" prefix={<BankOutlined />} />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="NIB" name="nib">
                                        <Input placeholder="Digite o NIB" prefix={<BankOutlined />} />
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="NIUB" name="niub">
                                        <Input placeholder="Digite o NIUB" prefix={<BankOutlined />} />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>

                        {/* Pagamento */}
                        <div className=' p-5'>
                            <Divider orientation='left'>Pagamento</Divider>
                            <Row gutter={16}>
                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Tipo de Pagamento" name="tipo_pagamento">
                                        <Select placeholder="Selecione o tipo de pagamento" style={{ width: '100%' }}>
                                            <Option value="Pronto pagamento">Pronto pagamento</Option>
                                            <Option value="Parcelado">Parcelado</Option>
                                        </Select>
                                    </Form.Item>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <Form.Item label="Forma de Pagamento" name="forma_pagamento">
                                        <Select placeholder="Selecione a forma de pagamento" style={{ width: '100%' }}>
                                            <Option value="Numerário">Numerário</Option>
                                            <Option value="Transferência">Transferência</Option>
                                            {/* Adicione outras formas conforme necessário */}
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>
                    </Collapse>

               

                    {/* Loader */}
                    {loading && (
                        <div style={{ textAlign: 'center', marginTop: '16px' }}>
                            <Spin size="large" />
                        </div>
                    )}
                </Form>
            </Card>
        </div> 
        <div className=' w-[40%] bg-gray-50 rounded-lg'>
        {loading ? (
                <Spin tip="Carregando fornecedores..." />
            ) : (
                <Table dataSource={suppliers} columns={columns} rowKey="id" />
            )}

        </div>
        </GlobalForm>
    );
};

export default FornecedorForm;
