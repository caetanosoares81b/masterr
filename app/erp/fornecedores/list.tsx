"use client";

import React, { useState, useEffect } from "react"; 
import { Table, Button, Modal, Form, Input, Select, Space, Typography, Popconfirm, message, Spin, Row, Col } from "antd";
import { DeleteOutlined, EditFilled, PlusOutlined } from "@ant-design/icons";
import { jwtDecode } from "jwt-decode";


const { Title } = Typography;
const { Option } = Select;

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

interface DecodedToken {
    id: number;
}

const provinces = [
    "Cabo Delgado", "Gaza", "Inhambane", "Manica", "Maputo", "Maputo (Cidade)",
    "Nampula", "Niassa", "Sofala", "Tete", "Zambézia"
];

const FornecedorList: React.FC = () => {
    const [suppliers, setSuppliers] = useState<SupplierData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [editingSupplier, setEditingSupplier] = useState<SupplierData | null>(null);
    const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
    const [userId, setUserId] = useState<number | null>(null);
    const [form] = Form.useForm();
const URL_BASE='https://csapi-v01.onrender.com'
    // Extrair userId do token JWT
    useEffect(() => {
        const token = localStorage.getItem("user");
        if (token) {
            try {
                const decodedToken = jwtDecode<DecodedToken>(token);
                setUserId(decodedToken.id);
                console.log("User ID:", decodedToken.id);
            } catch (error) {
                console.error("Erro ao decodificar o token:", error);
                message.error("Token inválido. Por favor, faça login novamente.");
            }
        }
    }, []);

    // Função para carregar fornecedores do backend
    const loadSuppliers = async () => {
        if (!userId) return;
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/fornecedores/${userId}`, { // Endpoint correto
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });
            if (!response.ok) throw new Error("Erro ao carregar fornecedores");
            const data: SupplierData[] = await response.json();
            console.log("Dados recebidos do backend:", data);
            
            if (Array.isArray(data)) {
                setSuppliers(data);
            } else {
                throw new Error("Formato de dados inesperado");
            }
        } catch (error) {
            console.error("Erro ao carregar fornecedores:", error);
            message.error("Erro ao carregar fornecedores.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSuppliers();
    }, [userId]);

    // Função para salvar ou atualizar fornecedor
    const onFinish = async (values: any) => {
        const supplierData = { ...values, user_id: userId };
        setLoading(true);
        try {
            const response = editingSupplier
                ? await fetch(`${URL_BASE}/fornecedores/${editingSupplier.id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                    body: JSON.stringify(supplierData),
                })
                : await fetch("${URL_BASE}/fornecedores", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                    body: JSON.stringify(supplierData),
                });

            if (!response.ok) throw new Error("Erro ao salvar fornecedor");
            message.success(editingSupplier ? "Fornecedor atualizado com sucesso!" : "Fornecedor cadastrado com sucesso!");
            setEditingSupplier(null);
            setIsModalVisible(false);
            form.resetFields();
            loadSuppliers();
        } catch (error) {
            console.error("Erro ao salvar fornecedor:", error);
            message.error("Erro ao salvar o fornecedor.");
        } finally {
            setLoading(false);
        }
    };

    // Função para deletar fornecedor
    const deleteSupplier = async (id: number) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/fornecedores/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });
            if (!response.ok) throw new Error("Erro ao excluir fornecedor");
            message.success("Fornecedor excluído com sucesso!");
            loadSuppliers();
        } catch (error) {
            console.error("Erro ao excluir fornecedor:", error);
            message.error("Erro ao excluir o fornecedor.");
        } finally {
            setLoading(false);
        }
    };

    // Função para editar fornecedor
    const editSupplier = (supplier: SupplierData) => {
        setEditingSupplier(supplier);
        form.setFieldsValue(supplier);
        setIsModalVisible(true);
    };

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
        },
        {
            title: "Telefones",
            key: "telefones",
            render: (text: any, record: SupplierData) => `${record.telefone1 || 'N/A'}, ${record.telefone2 || 'N/A'}`,
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
        },
        {
            title: "Ações",
            key: "acoes",
            render: (_: any, record: SupplierData) => (
                <Space>
                    <Button icon={<EditFilled />} onClick={() => editSupplier(record)}>
                        Editar
                    </Button>
                    <Popconfirm
                        title="Tem certeza que deseja excluir este fornecedor?"
                        onConfirm={() => deleteSupplier(record.id)}
                        okText="Sim"
                        cancelText="Não"
                    >
                        <Button icon={<DeleteOutlined />} danger>
                            Excluir
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Title level={4}>Gestão de Fornecedores</Title>

            <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                    setEditingSupplier(null);
                    form.resetFields();
                    setIsModalVisible(true);
                }}
                style={{ marginBottom: 16 }}
            >
                Adicionar Fornecedor
            </Button>

            {loading ? (
                <Spin tip="Carregando fornecedores..." />
            ) : (
                <Table dataSource={suppliers} columns={columns} rowKey="id" />
            )}

            <Modal
                title={editingSupplier ? "Editar Fornecedor" : "Adicionar Fornecedor"}
                visible={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={editingSupplier || {}}
                >
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="codigo"
                                label="Código"
                                rules={[{ required: true, message: "Por favor, insira o código!" }]}
                            >
                                <Input placeholder="Digite o código" size="large" disabled={!!editingSupplier} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="nome"
                                label="Nome"
                                rules={[{ required: true, message: "Por favor, insira o nome!" }]}
                            >
                                <Input placeholder="Digite o nome do fornecedor" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="email"
                                label="Email"
                                rules={[
                                    { required: true, message: "Por favor, insira o email!" },
                                    { type: 'email', message: 'Por favor, insira um email válido!' }
                                ]}
                            >
                                <Input placeholder="Digite o email do fornecedor" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="nuit"
                                label="NUIT"
                                rules={[{ required: true, message: "Por favor, insira o NUIT!" }]}
                            >
                                <Input placeholder="Digite o NUIT" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="pais"
                                label="País"
                            >
                                <Input placeholder="Digite o país" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="provincia"
                                label="Província"
                            >
                                <Select placeholder="Selecione a província" size="large">
                                    {provinces.map(province => (
                                        <Option key={province} value={province}>
                                            {province}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="distrito"
                                label="Distrito/Cidade"
                            >
                                <Input placeholder="Digite o distrito ou cidade" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="bairro"
                                label="Bairro/Av/Rua"
                            >
                                <Input placeholder="Digite o bairro, avenida ou rua" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="numero"
                                label="Número"
                            >
                                <Input placeholder="Digite o número" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="complemento"
                                label="Complemento"
                            >
                                <Input placeholder="Digite o complemento (opcional)" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="telefone1"
                                label="Telefone 1"
                            >
                                <Input placeholder="Digite o telefone principal" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="telefone2"
                                label="Telefone 2"
                            >
                                <Input placeholder="Digite o telefone secundário (opcional)" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="nome_banco"
                                label="Nome do Banco"
                            >
                                <Input placeholder="Digite o nome do banco" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="numero_conta"
                                label="Número da Conta"
                            >
                                <Input placeholder="Digite o número da conta" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="nib"
                                label="NIB"
                            >
                                <Input placeholder="Digite o NIB" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="niub"
                                label="NIUB"
                            >
                                <Input placeholder="Digite o NIUB" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="tipo_pagamento"
                                label="Tipo de Pagamento"
                            >
                                <Input placeholder="Digite o tipo de pagamento" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="forma_pagamento"
                                label="Forma de Pagamento"
                            >
                                <Input placeholder="Digite a forma de pagamento" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item className="w-full flex justify-end">
                        <Button type="primary" htmlType="submit" className="w-32" size="large" loading={loading}>
                            {editingSupplier ? "Atualizar" : "Salvar"}
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default FornecedorList;
