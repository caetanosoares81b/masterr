'use client';

import React, { useEffect, useState } from 'react';
import { 
    Table, 
    Button, 
    Popconfirm, 
    Modal, 
    Form, 
    Input, 
    notification, 
    Spin, 
    Row, 
    Col, 
    Select, 
    DatePicker 
} from 'antd';
import { 
    SearchOutlined, 
    EditOutlined, 
    DeleteOutlined, 
    PlusOutlined, 
    MinusCircleOutlined 
} from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';
import moment from 'moment';

interface Item {
    id?: number; // Tornar opcional para novos itens
    description: string;
    warehouseId: number;
    lot?: string;
    quantity: number;
    purchaseValue: number;
    unit: string;
    compraId?: number; // Tornar opcional
    artigoCode: string;
    key: string; // Chave única para React
}

interface Compra {
    id: number;
    user_id: number;
    documentType: string;
    documentNumber?: number;
    seriesId: number;
    emissionDate: string; // Formato: YYYY-MM-DD
    supplierCode: string;
    supplierName?: string;
    address?: string;
    nuit?: string;
    loadLocationId: number;
    unloadLocationId: number;
    currency: string;
    externalDocNumber: string;
    total: number;
    createdAt?: string; // Ajuste conforme o formato retornado
    items: Item[];
}

const { Option } = Select;

// Interfaces para dados auxiliares (Artigos, Armazens, etc.)
interface Artigo {
    codigo: string;
    descricao: string;
    nome: string;
    // Adicione outros campos conforme necessário
}

interface Armazem {
    id: number;
    codigo: string;
    descricao: string;
    // Adicione outros campos conforme necessário
}

interface Fornecedor {
    id: number;
    codigo: string;
    nome: string;
    morada: string;
    nuit: string;
    // Adicione outros campos conforme necessário
}

interface Serie {
    id: number;
    ano: string;
}

const ListCompras: React.FC = () => {
    const [compras, setCompras] = useState<Compra[]>([]);
    const [filteredCompras, setFilteredCompras] = useState<Compra[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [editingCompra, setEditingCompra] = useState<Compra | null>(null);
    const [modalVisible, setModalVisible] = useState<boolean>(false);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState<string>('');
    const [token, setToken] = useState<string | null>(null);

    // Estados para armazenar dados auxiliares
    const [artigos, setArtigos] = useState<Artigo[]>([]);
    const [armazens, setArmazens] = useState<Armazem[]>([]);
    const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
    const [series, setSeries] = useState<Serie[]>([]);
    const [companyId, setCompanyId] = useState<any>();

   
    // URL base do back-end
    const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE


    const fetchCompras = async (authToken: string) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/buscacompraporId/${authToken}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao buscar compras.');
            }

            const data: Compra[] = await response.json();
            setCompras(data);
            setFilteredCompras(data);
        } catch (error: any) {
            console.error('Erro ao buscar compras:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível buscar as compras.',
            });
        } finally {
            setLoading(false);
        }
    };


    const editada = async (authToken: any) => {
        setLoading(true);
        try {
            console.log(`testando___________ ${authToken}`)
            const response = await fetch(`${URL_BASE}/compras/${authToken}`, {
             
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao buscar compras.');
            }

            const data= await response.json();
            console.log(data)
             
            setCompras(data);
            setFilteredCompras(data);
        } catch (error: any) {
            console.error('Erro ao buscar compras:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível buscar as compras.',
            });
        } finally {
            setLoading(false);
        }
    };

    // Funções para buscar dados auxiliares
    const fetchArtigos = async (authToken: string) => {
        try {
            const response = await fetch(`${URL_BASE}/artigos/${authToken}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao buscar artigos.');
            }

            const data: Artigo[] = await response.json();
            setArtigos(data);
        } catch (error: any) {
            console.error('Erro ao buscar artigos:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível buscar os artigos.',
            });
        }
    };

    const fetchArmazens = async (authToken: string) => {
        try {
            const response = await fetch(`${URL_BASE}/armazens/${authToken}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao buscar armazéns.');
            }

            const data: Armazem[] = await response.json();
            setArmazens(data);
        } catch (error: any) {
            console.error('Erro ao buscar armazéns:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível buscar os armazéns.',
            });
        }
    };

    const fetchFornecedores = async (authToken: string) => {
        try {
            const response = await fetch(`${URL_BASE}/fornecedores/${authToken}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao buscar fornecedores.');
            }

            const data: Fornecedor[] = await response.json();
            setFornecedores(data);
        } catch (error: any) {
            console.error('Erro ao buscar fornecedores:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível buscar os fornecedores.',
            });
        }
    };

    const fetchSeries = async (authToken: string) => {
        try {
            const response = await fetch(`${URL_BASE}/series/${authToken}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao buscar séries.');
            }

            const data: Serie[] = await response.json();
            setSeries(data);
        } catch (error: any) {
            console.error('Erro ao buscar séries:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível buscar as séries.',
            });
        }
    };

    // useEffect para buscar o token e os dados iniciais
    useEffect(() => {
        const company = JSON.parse(localStorage.getItem("companyData") || "");
        const fetchedToken = localStorage.getItem('token');
        try {
          setToken(fetchedToken && company);
        if (fetchedToken) {
            setCompanyId(company.id);
            console.log(company.id)
            fetchCompras(company.id);
            fetchArtigos(company.id);
            fetchArmazens(company.id);
            fetchFornecedores(company.id);
            fetchSeries(company.id);
        } else {
            notification.error({
                message: 'Erro',
                description: 'Token de autenticação não encontrado. Por favor, faça login novamente.',
            });
            // Opcional: redirecionar para a página de login
        }
        } catch (error) {
          console.log(error);
        }
      
        
    }, []);

    // Função para deletar uma compra
    const handleDelete = async (id: number) => {
        if (!token) {
            notification.error({
                message: 'Erro',
                description: 'Token de autenticação não encontrado.',
            });
            return;
        }

        try {
            const response = await fetch(`${URL_BASE}/compras/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao deletar compra.');
            }

            setCompras(compras.filter(compra => compra.id !== id));
            setFilteredCompras(filteredCompras.filter(compra => compra.id !== id));
            notification.success({
                message: 'Sucesso',
                description: 'Compra deletada com sucesso!',
            });
        } catch (error: any) {
            console.error('Erro ao deletar compra:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível deletar a compra.',
            });
        }
    };

    // Função para editar uma compra
    const handleEdit = (compra: Compra) => {
       const editId = compra.id

        console.log(compra)
      editada(editId)
        setEditingCompra(compra);
        form.setFieldsValue({
            id: compra.id,
            documentType: compra.documentType,
            documentNumber: compra.documentNumber,
            seriesId: compra.seriesId,
            emissionDate: moment(compra.emissionDate, "YYYY-MM-DD"),
            supplierCode: compra.supplierCode,
            supplierName: compra.supplierName,
            address: compra.address,
            nuit: compra.nuit,
            loadLocationId: compra.loadLocationId,
            unloadLocationId: compra.unloadLocationId,
            currency: compra.currency,
            externalDocNumber: compra.externalDocNumber,
            total: compra.total,
            items: compra.items.map(item => ({
                key: item.id ? item.id.toString() : `new-${Date.now()}`, // Chave única
                description: item.description,
                warehouseId: item.warehouseId,
                lot: item.lot,
                quantity: item.quantity,
                purchaseValue: item.purchaseValue,
                unit: item.unit,
                artigoCode: item.artigoCode,
            })),
        });
        setModalVisible(true);
    };

    // Função para salvar as alterações
    const handleSave = async (values: any) => {
        if (!token) {
            notification.error({
                message: 'Erro',
                description: 'Token de autenticação não encontrado.',
            });
            return;
        }

        try {
            // Construir o objeto de dados para enviar ao backend
            const compraAtualizada: Compra = {
                ...editingCompra!, // Dados da compra sendo editada
                ...values,
                emissionDate: values.emissionDate.format("YYYY-MM-DD"), // Formatar a data
                items: values.items.map((item: any) => ({
                    ...item,
                    id: item.id || undefined, // Preservar o ID existente ou deixar undefined para novos itens
                    compraId: editingCompra!.id, // Garantir que compraId está correto
                })),
                total: calculateTotal(values.items),
            };

            // Log dos dados a serem enviados
            console.log('Dados da compra a ser atualizada:', compraAtualizada);

            const response = await fetch(`${URL_BASE}/compras/${compraAtualizada.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Token JWT
                },
                body: JSON.stringify(compraAtualizada),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao atualizar compra.');
            }

            const updatedCompra: Compra = await response.json();
            setCompras(compras.map(compra => compra.id === updatedCompra.id ? updatedCompra : compra));
            setFilteredCompras(filteredCompras.map(compra => compra.id === updatedCompra.id ? updatedCompra : compra));
            notification.success({
                message: 'Sucesso',
                description: 'Compra atualizada com sucesso!',
            });
            setModalVisible(false);
            setEditingCompra(null);
            form.resetFields();
        } catch (error: any) {
            console.error('Erro ao atualizar compra:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Não foi possível atualizar a compra.',
            });
        }
    };

    // Função para pesquisar por descrição
    const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value.toLowerCase();
        setSearchText(value);
        const filtered = compras.filter(compra =>
            compra.documentType.toLowerCase().includes(value) ||
            (compra.supplierName && compra.supplierName.toLowerCase().includes(value))
            // Adicione outros campos se desejar
        );
        setFilteredCompras(filtered);
    };

    // Função para calcular o total
    const calculateTotal = (items: any[]): number => {
        return items.reduce((acc, item) => acc + (item.purchaseValue || 0) * (item.quantity || 0), 0);
    };

    // useEffect para recalcular o total sempre que os itens forem alterados
    useEffect(() => {
        const items = form.getFieldValue('items') || [];
        const total = calculateTotal(items);
        form.setFieldsValue({ total });
    }, [form, form.getFieldValue('items')]);

    // Definição das colunas da tabela
    const columns: ColumnsType<Compra> = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            sorter: (a: Compra, b: Compra) => a.id - b.id,
        },
        {
            title: 'Tipo de Documento',
            dataIndex: 'documentType',
            key: 'documentType',
            sorter: (a: Compra, b: Compra) => a.documentType.localeCompare(b.documentType),
            filters: Array.from(new Set(compras.map(compra => compra.documentType)))
                .filter((tipo): tipo is string => tipo !== undefined && tipo !== null)
                .map(tipo => ({ text: tipo, value: tipo })),
            onFilter: (value, record) =>
                typeof value === 'string' ? record.documentType.includes(value) : false,
        },
        {
            title: 'Número do Documento',
            dataIndex: 'documentNumber',
            key: 'documentNumber',
            sorter: (a: Compra, b: Compra) => (a.documentNumber || 0) - (b.documentNumber || 0),
        },
        {
            title: 'Fornecedor',
            dataIndex: 'supplierName',
            key: 'supplierName',
            sorter: (a: Compra, b: Compra) => (a.supplierName || '').localeCompare(b.supplierName || ''),
            filters: Array.from(new Set(compras.map(compra => compra.supplierName)))
                .filter((nome): nome is string => nome !== undefined && nome !== null)
                .map(nome => ({ text: nome, value: nome })),
            onFilter: (value, record) =>
                typeof value === 'string' ? (record.supplierName || '').includes(value) : false,
        },
        {
            title: 'Endereço',
            dataIndex: 'address',
            key: 'address',
            render: (text: string) => text || 'N/A',
        },
        {
            title: 'NUIT',
            dataIndex: 'nuit',
            key: 'nuit',
            render: (text: string) => text || 'N/A',
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
            sorter: (a: Compra, b: Compra) => a.total - b.total,
            render: (value: number) => 
                (value !== undefined && typeof value === 'number') 
                    ? `R$ ${value.toFixed(2)}` 
                    : 'R$ 0.00',
        },
        {
            title: 'Ações',
            key: 'actions',
            render: (_: any, compra: Compra) => (
                <>
                    <Button 
                        onClick={() => handleEdit(compra)} 
                        type="link" 
                        icon={<EditOutlined />} 
                        style={{ padding: 0, marginRight: 8 }}
                    >
                        Editar
                    </Button>
                    <Popconfirm
                        title="Tem certeza que deseja deletar esta compra?"
                        onConfirm={() => handleDelete(compra.id)}
                        okText="Sim"
                        cancelText="Não"
                    >
                        <Button 
                            type="link" 
                            danger 
                            icon={<DeleteOutlined />} 
                            style={{ padding: 0 }}
                        >
                            Deletar
                        </Button>
                    </Popconfirm>
                </>
            ),
        },
    ];

    return (
        <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg">
            <h1 className="text-2xl font-bold mb-4">Compras Cadastradas</h1>

            <Row gutter={[16, 16]} className="mb-4">
                <Col span={8}>
                    <Input
                        placeholder="Pesquisar por Tipo de Documento ou Fornecedor"
                        prefix={<SearchOutlined />}
                        onChange={handleSearch}
                        value={searchText}
                        allowClear
                        style={{ width: '100%' }}
                    />
                </Col>
                {/* Você pode adicionar mais filtros aqui, se necessário */}
            </Row>

            {loading ? (
                <div className="flex justify-center items-center">
                    <Spin size="large" />
                </div>
            ) : (
                <Table
                    columns={columns}
                    dataSource={filteredCompras}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    bordered
                    scroll={{ x: 'max-content' }}
                />
            )}

            {/* Modal para editar uma compra */}
            <Modal
                title="Editar Compra"
                visible={modalVisible}
                onCancel={() => { setModalVisible(false); setEditingCompra(null); form.resetFields(); }}
                footer={null}
                bodyStyle={{ padding: '20px' }}
                width={800} // Ajuste o tamanho conforme necessário
            >
                <Form
                    form={form}
                    initialValues={editingCompra || {}}
                    onFinish={handleSave}
                    layout="vertical"
                >
                    <Form.Item name="id" style={{ display: 'none' }}>
                        <Input />
                    </Form.Item>

                    {/* Campos da Compra */}
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                name="documentType" 
                                label="Tipo de Documento" 
                                rules={[{ required: true, message: 'Por favor, insira o tipo de documento!' }]}
                            >
                                <Input placeholder="Digite o tipo de documento" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                name="documentNumber" 
                                label="Número do Documento" 
                                rules={[{ required: true, message: 'Por favor, insira o número do documento!' }]}
                            >
                                <Input type="number" placeholder="Digite o número do documento" min={0} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                name="supplierCode" 
                                label="Código do Fornecedor" 
                                rules={[{ required: true, message: 'Por favor, insira o código do fornecedor!' }]}
                            >
                                <Select
                                    showSearch
                                    placeholder="Selecione o fornecedor"
                                    optionFilterProp="children"
                                    onChange={(value) => {
                                        const fornecedor = fornecedores.find(f => f.codigo === value);
                                        if (fornecedor) {
                                            form.setFieldsValue({
                                                supplierName: fornecedor.nome,
                                                address: fornecedor.morada, // Usando 'morada' ao invés de 'distrito'
                                                nuit: fornecedor.nuit,
                                            });
                                            console.log("Fornecedor selecionado:", fornecedor);
                                        }
                                    }}
                                    filterOption={(input, option) =>
                                        (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                                    }
                                >
                                    {fornecedores.map((fornecedor) => (
                                        <Option key={fornecedor.codigo} value={fornecedor.codigo}>
                                            {fornecedor.codigo} - {fornecedor.nome}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                name="supplierName" 
                                label="Nome do Fornecedor" 
                                rules={[{ required: true, message: 'Por favor, insira o nome do fornecedor!' }]}
                            >
                                <Input placeholder="Nome do fornecedor" disabled />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                name="address" 
                                label="Endereço" 
                                rules={[{ required: true, message: 'Por favor, insira o endereço!' }]}
                            >
                                <Input placeholder="Endereço do fornecedor" disabled />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                name="nuit" 
                                label="NUIT" 
                                rules={[{ required: true, message: 'Por favor, insira o NUIT!' }]}
                            >
                                <Input placeholder="NUIT do fornecedor" disabled />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                name="loadLocationId" 
                                label="Local de Carga" 
                                rules={[{ required: true, message: 'Por favor, selecione o local de carga!' }]}
                            >
                                <Select placeholder="Selecione o local de carga">
                                    {armazens.map((armazem) => (
                                        <Option key={armazem.id} value={armazem.id}>
                                            {armazem.codigo} - {armazem.descricao}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                name="unloadLocationId" 
                                label="Local de Descarrega" 
                                rules={[{ required: true, message: 'Por favor, selecione o local de descarrega!' }]}
                            >
                                <Select placeholder="Selecione o local de descarrega">
                                    {armazens.map((armazem) => (
                                        <Option key={armazem.id} value={armazem.id}>
                                            {armazem.codigo} - {armazem.descricao}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                name="seriesId" 
                                label="Série" 
                                rules={[{ required: true, message: 'Por favor, selecione a série!' }]}
                            >
                                <Select placeholder="Selecione a série">
                                    {series.map((serie) => (
                                        <Option key={serie.id} value={serie.id}>
                                            {serie.ano}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                name="externalDocNumber" 
                                label="Número do Documento Externo" 
                                rules={[{ required: true, message: 'Por favor, insira o número do documento externo!' }]}
                            >
                                <Input placeholder="Número do documento externo" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                name="emissionDate" 
                                label="Data de Emissão" 
                                rules={[{ required: true, message: 'Por favor, insira a data de emissão!' }]}
                            >
                                <DatePicker style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                name="currency" 
                                label="Moeda" 
                                rules={[{ required: true, message: 'Por favor, selecione a moeda!' }]}
                            >
                                <Select placeholder="Selecione a moeda">
                                    <Option value="MT">MT</Option>
                                    <Option value="USD">USD</Option>
                                    {/* Adicione outras moedas conforme necessário */}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="total" label="Total">
                        <Input type="number" placeholder="Total" min={0} step="0.01" disabled />
                    </Form.Item>

                    {/* Seção de Itens */}
                    <Form.List name="items">
                        {(fields, { add, remove }) => (
                            <>
                                <h3>Itens</h3>
                                {fields.map(({ key, name, ...restField }) => (
                                    <Row gutter={16} key={key} align="middle">
                                        <Col span={4}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'artigoCode']}
                                                label="Código do Artigo"
                                                rules={[{ required: true, message: 'Selecione o artigo!' }]}
                                            >
                                                <Select placeholder="Selecione o artigo">
                                                    {artigos.map((artigo) => (
                                                        <Option key={artigo.codigo} value={artigo.codigo}>
                                                            {artigo.codigo} - {artigo.descricao}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'warehouseId']}
                                                label="Armazém"
                                                rules={[{ required: true, message: 'Selecione o armazém!' }]}
                                            >
                                                <Select placeholder="Selecione o armazém">
                                                    {armazens.map((armazem) => (
                                                        <Option key={armazem.id} value={armazem.id}>
                                                            {armazem.codigo} - {armazem.descricao}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col span={6}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'description']}
                                                label="Descrição"
                                                rules={[{ required: true, message: 'Insira a descrição!' }]}
                                            >
                                                <Input placeholder="Descrição do item" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'lot']}
                                                label="Lote (Opcional)"
                                            >
                                                <Input placeholder="Lote" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={3}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'quantity']}
                                                label="Quantidade"
                                                rules={[{ required: true, message: 'Insira a quantidade!' }]}
                                            >
                                                <Input type="number" placeholder="Qtd" min={0} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={3}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'purchaseValue']}
                                                label="Valor de Compra"
                                                rules={[{ required: true, message: 'Insira o valor!' }]}
                                            >
                                                <Input type="number" placeholder="Valor" min={0} step="0.01" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={2} style={{ display: 'flex', alignItems: 'center' }}>
                                            <Button
                                                type="link"
                                                danger
                                                icon={<MinusCircleOutlined />}
                                                onClick={() => remove(name)}
                                            />
                                        </Col>
                                    </Row>
                                ))}
                                <Form.Item>
                                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                        Adicionar Item
                                    </Button>
                                </Form.Item>
                            </>
                        )}
                    </Form.List>

                    {/* Botões de Ação */}
                    <Form.Item style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button 
                            type="default" 
                            onClick={() => { setModalVisible(false);}} 
                            style={{ marginRight: '10px' }}
                        >
                            Cancelar
                        </Button>
                        <Button 
                            type="primary" 
                            htmlType="submit"
                        >
                            Salvar
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );

};

export default ListCompras;
