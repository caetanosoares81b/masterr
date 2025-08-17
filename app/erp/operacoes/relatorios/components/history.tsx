import React, { useState, useEffect } from 'react';
import { Input, Table, DatePicker, Select, Typography, Space, Spin, Button, Row, Col } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
    TagsOutlined,
    CalendarOutlined,
    UserOutlined,
    DollarCircleOutlined,
    ClockCircleOutlined,
    ReloadOutlined,
    HistoryOutlined,
} from '@ant-design/icons';
import moment from 'moment';

interface Movimento {
    data: Dayjs;
    tipo: string;
    descricao: string;
    usuario?: string;
    quantidade?: number;
    valorTotal?: number;
}

interface Artigo {
    id: string;
    codigo: string;
    descricao: string;
    preco_venda: number;
    preco_compra: number;
    estoque_reposicao: number;
    estoque_minimo: number;
    estoque_maximo: number;
}

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title, Text } = Typography;

const History: React.FC = () => {
    const [artigos, setArtigos] = useState<Artigo[]>([]);
    const [codigoArtigo, setCodigoArtigo] = useState<string>('');
    const [movimentos, setMovimentos] = useState<Movimento[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [dataInicio, setDataInicio] = useState<Dayjs | null>(null);
    const [dataFim, setDataFim] = useState<Dayjs | null>(null);
    const [tipo, setTipo] = useState<string>('');
    const [usuario, setUsuario] = useState<string>('');
    const [companyId, setCompanyId] = useState<string | null>(null);

    useEffect(() => {
        const token = localStorage.getItem('user');
        if (token) {
            try {
                const decodedUser = JSON.parse(atob(token.split('.')[1]));
                setCompanyId(decodedUser.empresa_id);
            } catch (error) {
                console.error('Erro ao decodificar o token:', error);
            }
        }
    }, []);

    useEffect(() => {
        const fetchArtigos = async () => {
            if (!companyId) return;

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${companyId}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('user')}`,
                    },
                });

                if (!response.ok) {
                    throw new Error('Erro ao buscar artigos');
                }

                const data = await response.json();
                setArtigos(data);
            } catch (error) {
                console.error('Erro ao buscar artigos:', error);
            }
        };

        fetchArtigos();
    }, [companyId]);

    useEffect(() => {
        if (codigoArtigo) {
            fetchHistorico();
        } else {
            setMovimentos([]);
        }
    }, [codigoArtigo, dataInicio, dataFim, tipo, usuario]);

    const fetchHistorico = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/historico/${codigoArtigo}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('user')}`,
                },
            });

            if (!response.ok) {
                throw new Error('Erro ao buscar histórico do artigo');
            }

            let historico = await response.json();

            historico = historico.map((mov: Movimento) => ({
                ...mov,
                data: dayjs(mov.data),
            }));

            historico = historico.filter((m: Movimento) => {
                if (dataInicio && dataFim && !moment(m.data.toDate()).isBetween(dataInicio.toDate(), dataFim.toDate(), undefined, '[]')) {
                    return false;
                }
                return true;
            });

            historico = historico.filter((m: Movimento) => {
                            if (dataInicio && dataFim && !moment(m.data.toDate()).isBetween(dataInicio.toDate(), dataFim.toDate(), undefined, '[]')) {
                                return false;
                            }
                            if (tipo && m.tipo !== tipo) {
                                return false;
                            }
                            if (usuario && !(m.usuario?.toLowerCase().includes(usuario.toLowerCase()))) {
                                return false;
                            }
                            return true;
                        });

            setMovimentos(historico);
        } catch (error) {
            console.error('Erro ao buscar histórico:', error);
            setMovimentos([]);
        } finally {
            setLoading(false);
        }
    };

    const resetFilters = () => {
        setCodigoArtigo('');
        setDataInicio(null);
        setDataFim(null);
        setTipo('');
        setUsuario('');
        setMovimentos([]);
    };

    const columns = [
        {
            title: 'Data',
            dataIndex: 'data',
            key: 'data',
            render: (text: Dayjs) => text.format('DD/MM/YYYY HH:mm'),
        },
        {
            title: 'Tipo',
            dataIndex: 'tipo',
            key: 'tipo',
            render: (text: string) => (
                <span>
                    <TagsOutlined style={{ marginRight: 5 }} />
                    {text}
                </span>
            ),
        },
        {
            title: 'Descrição',
            dataIndex: 'descricao',
            key: 'descricao',
        },
        {
            title: 'Usuário',
            dataIndex: 'usuario',
            key: 'usuario',
            render: (text: string | undefined) => (text ? <span><UserOutlined /> {text}</span> : 'N/A'),
        },
        {
            title: 'Quantidade',
            dataIndex: 'quantidade',
            key: 'quantidade',
            render: (text: number | undefined) => (
                <Text strong style={{ color: text && text > 0 ? 'green' : 'red' }}>
                    {text || 'N/A'}
                </Text>
            ),
        },
        {
            title: 'Valor Total',
            dataIndex: 'valorTotal',
            key: 'valorTotal',
            
        },
    ];

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <Row justify="space-between" align="middle" style={{ marginBottom: '20px' }}>
                <Col>
                    <Title level={2}>
                        <HistoryOutlined style={{ marginRight: 10 }} />
                        Histórico de Artigos
                    </Title>
                </Col>
                <Col>
                    <Button type="primary" icon={<ReloadOutlined />} onClick={resetFilters}>
                        Resetar Filtros
                    </Button>
                </Col>
            </Row>

            <Space direction="vertical" style={{ width: '100%', marginBottom: '20px' }}>
                <Space direction="horizontal" style={{ width: '100%' }}>
                    <Select
                        showSearch
                        placeholder="Selecione um Artigo"
                        style={{ width: '70%' }}
                        value={codigoArtigo || undefined}
                        onChange={(value) => setCodigoArtigo(value)}
                        filterOption={(input, option) =>
                            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                        }
                    >
                        {artigos.map((artigo) => (
                            <Option key={artigo.codigo} value={artigo.codigo}>
                                {artigo.descricao} ({artigo.codigo})
                            </Option>
                        ))}
                    </Select>

                    <Input
                        style={{ width: '30%' }}
                        placeholder="Ou digite o código"
                        value={codigoArtigo}
                        onChange={(e) => setCodigoArtigo(e.target.value)}
                    />
                </Space>

                <Space direction="horizontal" size="middle">
                    <RangePicker
                        format="DD/MM/YYYY"
                        value={[dataInicio, dataFim]}
                        onChange={(dates) => {
                            setDataInicio(dates && dates[0] ? dates[0] : null);
                            setDataFim(dates && dates[1] ? dates[1] : null);
                        }}
                    />

                    <Select
                        style={{ width: 150 }}
                        placeholder="Tipo de Movimento"
                        value={tipo || undefined}
                        onChange={(value) => setTipo(value)}
                    >
                        <Option value="">Todos</Option>
                        <Option value="Compra">Compra</Option>
                        <Option value="Venda">Venda</Option>
                        <Option value="Entrada">Entrada</Option>
                        <Option value="Transferencia">Transferência</Option>
                        <Option value="Criacao">Criação</Option>
                        <Option value="Edicao">Edição</Option>
                        <Option value="Exclusao">Exclusão</Option>
                    </Select>

                    <Input
                        style={{ width: 150 }}
                        placeholder="Usuário"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                    />
                </Space>
            </Space>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                    <Spin size="large" />
                </div>
            ) : (
                <Table
                    columns={columns}
                    dataSource={movimentos}
                    rowKey={(record) => `${record.data}-${record.tipo}`}
                    pagination={{ pageSize: 10 }}
                />
            )}
        </div>
    );
};

export default History;