"use client";
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Layout, Menu, Table, Typography, Modal, List, InputNumber, Button, Input, notification, Space, Divider, Tag, message, Select, Spin, Form, Card } from 'antd';
const { Option } = Select;
import {
    SaveOutlined,
    PlusOutlined,
    PauseOutlined,
    ReloadOutlined,
    PrinterOutlined,
    FileOutlined,
    SettingOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    ProfileOutlined,
    FolderOpenOutlined,
    DollarOutlined,
    FileSyncOutlined,
    UserOutlined,
    DeleteOutlined,
    ArrowLeftOutlined,
    ClockCircleOutlined
} from '@ant-design/icons';
import Draggable, { DraggableData, DraggableEvent } from 'react-draggable';
import { v4 as uuidv4 } from 'uuid';
import { useLogin } from '../context/AuthContext';
import Invoice from './print';
import { useRouter } from 'next/navigation';
import { Empresa } from '@/components/types/companyType';
import { decode, JwtPayload } from 'jsonwebtoken';
import dayjs from 'dayjs';
import Invoices from './savePrinter';
import CaixaHistoricoModal from './components/CaixaHistoricoModal';
import { useReactToPrint } from 'react-to-print';
import { printFormData } from './components/Receipt';
const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;

interface Item {
    iva_type: string;
    code: string;
    codigo: string;
    iva: any;
    id_empresa: any;
    id: string;
    descricao: string;
    preco_venda: number;
    preco_compra: string;
    tipo_artigo: string;
    codigo_armazem: string;
    medida: string;
    codigo_familia: string;
    codigo_subfamilia: string;
    estoque_minimo: number;
    estoque_maximo: number;
    estoque_reposicao: number;
    id_usuario: number;
    data_lote: string;
    descricao_lote: string | null;
    foto: string | null;
    criado_em: string;
    idfamilia: number;
    idarmazem: number;
    idsubfamilia: number;
    updated_at: string
    qty: number;
    netTotal: number;
}

interface ItemComDisplayId extends Item {
    iva_type: string;
    iva: any;
    displayId: number;
}


export interface SerieEmVigor {
    id: number;
    serie_id: number;
    empresa_id: number;
    descricao: string;
    ano: number;
}

interface DecodedToken extends JwtPayload {
    empresa_id: number;
    empresa: any;
    id: number;
    perfil: string;
    email: string;
    nome: string;
    posicao: string;
    empresas: string;
}

interface Caixa {
    id: number;
    empresa_id: number;
    user_id: number;
    saldo_inicial: number;
    saldo_final: number | null;
    aberto_em: string;
    fechado_em: string | null;
    status: string;
}

interface Cliente {
    id: number;
    codigo: string;
    nome: string;
    provincia: string;
    distrito: string;
    bairro: string;
    numero: string;
    nuit: string;
    telefone1: string;
    telefone2: string | null;
    email: string | null;
    tipo_pagamento: string | null;
    forma_pagamento: string;
    credito: string | null;
    created_at: string;
    updated_at: string | null;
    endereco?: string;
    telefone?: string; // Added this optional property
}

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
const QUANTIDADE_PADRAO = 1;

const ListaDeProdutos = ({ produtos, onSelecionarProduto }: { produtos: ItemComDisplayId[]; onSelecionarProduto: (produto: Item) => void }) => {
    return (
        <List
            bordered
            dataSource={produtos}
            renderItem={(produto) => (
                <List.Item
                    onClick={() => onSelecionarProduto(produto)}
                    style={{
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '4px 8px',
                        backgroundColor: '#f0f2f5',
                    }}
                >
                    <span>{produto.displayId}. {produto.descricao}</span>
                    <span>{produto.preco_venda}</span>
                </List.Item>
            )}
            style={{ backgroundColor: '#f0f2f5', padding: 5 }}
        />
    );
};

const formatarMoeda = (valor: number | undefined): string => {
    if (typeof valor !== 'number' || isNaN(valor)) {
        return '0,00 MT';
    }
    return `${valor.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MT`;
};

const calcularTotal = (itens: Item[]): number => {
    return itens.reduce((acc, item) => {
        const quantidade = Number(item.qty) || 0;
        const preco = Number(item.preco_venda) || 0;
        const taxaIVA = Number(item.iva) || 0;
        // Normaliza o tipo de IVA para comparação
        const tipoIVA = (item.iva_type || 'jusante').toLowerCase();
        // Utiliza a função auxiliar para cada item:
        const totalItem = calcularTotalComIVA(preco, quantidade, taxaIVA, tipoIVA);
        return acc + totalItem;
    }, 0);
};

const calcularTotalComIVA = (
  preco: number,
  quantidade: number,
  taxaIVA: number,
  tipoIVA: string
) => {
  const tipoIVANormalizado = (tipoIVA || 'jusante').toLowerCase() as 'montante' | 'jusante';
  const subtotal = preco * quantidade;
  if (tipoIVANormalizado === 'montante') {
    // Preço já inclui o IVA, não acrescenta nada
    return subtotal;
  } else {
    // Acrescenta o IVA ao subtotal
    const valorIVA = subtotal * (taxaIVA / 100);
    return subtotal + valorIVA;
  }
};

export default function Home() {
    const [itens, setItens] = useState<Item[]>([]);
    const [transacoesSuspensa, setTransacoesSuspensa] = useState<Item[][]>([]);
    const [isModalVisivel, setIsModalVisivel] = useState(false);
    const [idEmpresa, setIdEmpresa] = useState<any>();
    const [serieEmVigor, setSerieEmVigor] = useState<SerieEmVigor | null>(null);
    const [empresa, setEmpresa] = useState<Empresa | null>();
    const [termoPesquisa, setTermoPesquisa] = useState('');
    const [isArrastavel, setIsArrastavel] = useState(true);
    const [carregando, setCarregando] = useState(true);
    const [produtos, setProdutos] = useState<ItemComDisplayId[]>([]);
    const [produtosFiltrados, setProdutosFiltrados] = useState<ItemComDisplayId[]>([]);
    const { userId, isAuthenticated, logout } = useLogin();
    const [usuario, setUsuario] = useState<DecodedToken | null>(null);
    const router = useRouter();
    const [valorTotal, setValorTotal] = useState(0);
    const [clienteS, setClienteS] = useState<Cliente[]>([]);
    const [selectedDocumentType, setSelectedDocumentType] = useState<string>("VD");
    const [documentTitle, setDocumentTitle] = useState<string>("Venda a Dinheiro");
    const [documentNumber, setDocumentNumber] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [nextNumber, setNextNumber] = useState<string>("");
 const[logo, setLogo] = useState<string | null>(null);
    const draggleRef = useRef<HTMLDivElement>(null);
    const bounds = draggleRef.current
        ? {
            left: -draggleRef.current.offsetLeft,
            top: -draggleRef.current.offsetTop,
            bottom: window.innerHeight - draggleRef.current.offsetTop,
            right: window.innerWidth - draggleRef.current.offsetLeft,
        }
        : undefined;

    const [caixaAberto, setCaixaAberto] = useState<Caixa | null>(null);
    const [isModalAberturaFechoCaixa, setIsModalAberturaFechoCaixa] = useState(false);
    const [saldoInicial, setSaldoInicial] = useState<number | undefined>(undefined);
    const [saldoFinal, setSaldoFinal] = useState<number | undefined>(undefined);
    const [botoesDesabilitados, setBotoesDesabilitados] = useState(true);

    const invoiceRef = useRef<HTMLDivElement>(null);

    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(null);
    const [buscandoClientes, setBuscandoClientes] = useState(false);
    const [termoPesquisaCliente, setTermoPesquisaCliente] = useState('');

    const [historicoModalVisivel, setHistoricoModalVisivel] = useState(false);
    const [historicoCaixa, setHistoricoCaixa] = useState<any>(null);

    // Removed duplicate state declaration since nextNumber is already defined

    const [dataToPrint, setDataToPrint] = useState<any>(null);
    const [itemToPrint, setItemToPrint] = useState<any[]>([]);
    const [itemId, setItemId] = useState<number | null>(null);
    const [responseData, setResponseData] = useState<boolean>(false);

    const [selectedPrinter, setSelectedPrinter] = useState('pos');
    const [loadingPrinter, setLoadingPrinter] = useState(false);
    const [savedPrinter, setSavedPrinter] = useState<string | null>(null);
    const [selectedItemStock, setSelectedItemStock] = useState<number | null>(null);
    const [currentTime, setCurrentTime] = useState(dayjs());
    const [isPrintingSaving, setIsPrintingSaving] = useState(false); 
    const [isSaving, setIsSaving] = useState(false);
    const [activeIva, setActiveIva] = useState<number | null>(null);
    const [itemVatTypes, setItemVatTypes] = useState<Record<string, 'montante' | 'jusante'>>({});
    const [summary, setSummary] = useState<{ merchandise: number; iva: number; discount: number; total: number; }>({
        merchandise: 0,
        iva: 0,
        discount: 0,
        total: 0
    });

    const fetchWithToken = useCallback(async (url: string, options: any = {}) => {
        const token = localStorage.getItem('user');
        if (!token) {
          
            router.push('/');
            return;
        }
    
        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    
        const mergedOptions = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            }
        };
    
        try {
            const response = await fetch(url, mergedOptions);
            if (!response.ok) {
                if (response.status === 401) {
                    notification.error({
                        message: 'Erro',
                        description: 'Sessão expirada. Por favor, faça login novamente.',
                        duration: 3
                    });
                    logout();
                    router.push('/');
                    return;
                }
                const errorData = await response.json();
                throw new Error(errorData.message || 'Erro na requisição');
            }
            return await response.json();
        } catch (error: any) {
            console.error('Erro na requisição:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao fazer pedido.',
                duration: 3
            });
            throw error;
        }
    }, [router, logout]);
    

    const buscarArtigos = useCallback(async () => {
        if (!idEmpresa) {
            console.error('ID da Empresa é nulo. Não é possível buscar artigos.', idEmpresa);
            return;
        }
        setCarregando(true);
        try {

            const data = await fetchWithToken(`${URL_BASE}/artigosbyuser/${idEmpresa}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user")}`,
                },
            })

            const dadosNumerados: ItemComDisplayId[] = data.map((produto: Item, index: number) => ({
                ...produto,
                displayId: index + 1,
            }));
            setProdutos(dadosNumerados);
            setProdutosFiltrados(dadosNumerados);
        } catch (error) {

        } finally {
            setCarregando(false);
        }
    }, [idEmpresa, fetchWithToken]);


    const buscarSerieEmVigor = useCallback(async () => {
        if (!idEmpresa) return;
        try {
            const data = await fetchWithToken(`${URL_BASE}/serieEmVigor/empresa/${idEmpresa}`);
            console.log(data)
            setSerieEmVigor(data[0]);
        } catch (error: any) {
            if (error.message !== 'No SerieEmVigor found for this empresa_id') {
                console.error("Erro ao carregar as séries em vigor:", error);
                      }
        }

    }, [idEmpresa, fetchWithToken]);

    const buscarCaixaAberto = useCallback(async () => {
        if (!idEmpresa || !userId) return;
        try {
            const data = await fetchWithToken(`${URL_BASE}/caixa/aberto/${idEmpresa}/${userId}`);
            setCaixaAberto(data);
              setBotoesDesabilitados(data === null);
        } catch (error: any) {
         
                console.error("Erro ao carregar caixa aberto:", error);
            
            setCaixaAberto(null);
               setBotoesDesabilitados(true);
        }
    }, [idEmpresa, userId, fetchWithToken]);

    const buscarClientes = useCallback(async () => {
        if (!idEmpresa) return;
        setBuscandoClientes(true);
        try {
            const response = await fetch(`${URL_BASE}/clientes/${idEmpresa}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user")}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao buscar clientes');
            }

            const data = await response.json();
            console.log("Clientes carregados:", data);
            setClienteS(data);
        } catch (error) {
            console.error("Erro ao carregar clientes:", error);
            message.error("Erro ao carregar lista de clientes");
        } finally {
            setBuscandoClientes(false);
        }
    }, [idEmpresa]);

    const buscarHistoricoCaixa = async () => {
        if (!caixaAberto?.id) return;
        
        try {
            const data = await fetchWithToken(`${URL_BASE}/history/${caixaAberto.id}`);
            setHistoricoCaixa(data);
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao buscar histórico do caixa',
                duration: 3
            });
        }
    };

    const fetchActiveIva = async () => {
        if (!idEmpresa) return;
        try {
            const response = await fetch(`${URL_BASE}/ivas/active/${idEmpresa}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('user')}`
                }
            });

            if (!response.ok) {
                if (response.status === 404) return;
                throw new Error('Failed to fetch active IVA');
            }

            const data = await response.json();
            if (data && data.taxa) {
                setActiveIva(Number(data.taxa));
                
                // Update all existing items with active IVA
                const itensAtualizados = itens.map(item => ({
                    ...item,
                    iva: Number(data.taxa)
                }));
                setItens(itensAtualizados);
            }
        } catch (error) {
            console.error('Error fetching active IVA:', error);
        }
    };

    useEffect(() => {
        const storedLogo = localStorage.getItem('logoImage');
        if (storedLogo) {
         setLogo(storedLogo);
         console.log(storedLogo);
        }
        const token = localStorage.getItem("user");
        if (token) {
            try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
              console.log("decode user",decodedUser)
                if (decodedUser) {
                    setIdEmpresa(decodedUser.empresa_id);
                    setUsuario(decodedUser);
                    setEmpresa(decodedUser.empresa);
                }
            } catch (error) {
                console.error("Erro ao decodificar o token:", error);
            }
        }
    }, []);


    useEffect(() => {
        const token = localStorage.getItem("user");
        const companyData = localStorage.getItem("companyData");
        if (token) {
            try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
                if (decodedUser.plano) {

                    setIdEmpresa(decodedUser.empresa_id);
                    setUsuario(decodedUser);

                    console.log(decodedUser.empresa.id)
                    return;

                }
                if (companyData) {

                    const companyDataJson = JSON.parse(companyData);
                    console.log("dados", companyDataJson)
                    console.log(companyDataJson)
                    setIdEmpresa(companyDataJson.id);
                    setUsuario(companyDataJson.admin_id);
                    return;
                }

            } catch (error) {
                console.error("Erro ao decodificar o token:", error);
            }
        }


    }, []);

    useEffect(() => {
        buscarArtigos();
        buscarSerieEmVigor()
        buscarCaixaAberto();
    }, [buscarArtigos, buscarSerieEmVigor, buscarCaixaAberto]);

    useEffect(() => {
        const filtrados = produtos.filter((produto) =>
            produto.descricao.toLowerCase().includes(termoPesquisa.toLowerCase())
        );
        setProdutosFiltrados(filtrados);
    }, [termoPesquisa, produtos]);

    useEffect(() => {
        setValorTotal(calcularTotal(itens));
    }, [itens]);

    useEffect(() => {
        setCurrentTime(dayjs());
        const timer = setInterval(() => {
            setCurrentTime(dayjs());
        }, 60000); // Update every minute

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        buscarCaixaAberto();
    }, [buscarCaixaAberto]);

    useEffect(() => {
        if (caixaAberto) {
            buscarHistoricoCaixa();
        }
    }, [caixaAberto]);

    useEffect(() => {
        if (idEmpresa) {
            buscarClientes();
        }
    }, [idEmpresa, buscarClientes]);

    useEffect(() => {
        // Define VD como documento padrão ao iniciar
        setSelectedDocumentType("VD");
        setDocumentTitle("Venda a Dinheiro");
    }, []);

    useEffect(() => {
        if (caixaAberto?.id && selectedDocumentType) {
            fetchNextCodigo(caixaAberto.id, selectedDocumentType);
        }
    }, [caixaAberto?.id]);

    useEffect(() => {
        if (idEmpresa) {
            setSavedPrinter('pos');
        }
    }, [idEmpresa]);

    useEffect(() => {
        if (idEmpresa) {
            fetchActiveIva();
        }
    }, [idEmpresa]);

    // Add another useEffect to show notification when activeIva changes
    useEffect(() => {
        if (activeIva !== null) {
            notification.info({
                message: 'IVA em vigor',
                description: `${activeIva}%`,
                duration: 3
            });
        }
    }, [activeIva]);

    const handleNovo = async () => {
        setSelectedItemStock(null);
        if (itens.length > 0) {
            Modal.confirm({
                title: 'Nova Venda',
                content: 'Existem itens no carrinho. Deseja iniciar uma nova venda?',
                onOk: async () => {
                    try {
                        // Reset sale states
                        setItens([]);
                        setClienteSelecionado(null);
                        
                        // Get next document number for current document type
                        if (caixaAberto?.id && selectedDocumentType) {
                            await fetchNextCodigo(caixaAberto.id, selectedDocumentType);
                        }
                        
                        notification.success({
                            message: 'Sucesso',
                            description: 'Nova venda iniciada.',
                            duration: 2
                        });
                    } catch (error: any) {
                        notification.error({
                            message: 'Erro',
                            description: error.message || 'Erro ao iniciar nova venda',
                            duration: 3
                        });
                    }
                }
            });
            if (caixaAberto?.empresa_id && selectedDocumentType) {
                await fetchNextCodigo(caixaAberto.empresa_id, selectedDocumentType);
            }
        } else {
            // If no items, just get next document number
            try {
                if (caixaAberto?.empresa_id && selectedDocumentType) {
                    await fetchNextCodigo(caixaAberto.empresa_id, selectedDocumentType);
                }
                notification.success({
                    message: 'Sucesso',
                    description: 'Nova venda iniciada.',
                    duration: 2
                });
            } catch (error: any) {
                notification.error({
                    message: 'Erro',
                    description: error.message || 'Erro ao buscar próximo número do documento',
                    duration: 3
                });
            }
        }
    };

    const handleCancelar = () => {
        setIsModalVisivel(false);
    };

    const handleQuantidadeChange = (valor: number | null, registro: Item) => {
        // Check if quantity exceeds available stock
        if (valor && valor > registro.estoque_reposicao) {
            notification.error({
                message: 'Erro',
                description: `Quantidade excede o estoque disponível (${registro.estoque_reposicao} unidades)`,
                duration: 3,
            });
            return;
        }
    
        const itensAtualizados = itens.map(item => {
            if (item.id === registro.id) {
                return { ...item, qty: valor || QUANTIDADE_PADRAO };
            }
            return item;
        });
        setItens(itensAtualizados);
    };

    const handleRemoverItem = (id: any) => {
        // Remove the item from the list
        const itensAtualizados = itens.filter(item => item.id !== id);
        
        // Update items with active IVA if available
        const itensComIva = itensAtualizados.map(item => ({
            ...item,
            iva: activeIva !== null ? activeIva : (item.iva || 17)
        }));
        
        setItens(itensComIva);
        
        // Clear selected item stock
        setSelectedItemStock(null);
    
        notification.success({
            message: 'Sucesso',
            description: 'Item removido com sucesso.',
            duration: 2,
        });
    };

    const handleSalvar = () => {
        localStorage.setItem('transacoes', JSON.stringify(itens));
        setItens([]);
        notification.success({
            message: 'Sucesso',
            description: 'Transação salva com sucesso.',
            duration: 2,
        });
    };

    const handleSuspender = () => {
        if (itens.length > 0) {
            setTransacoesSuspensa([...transacoesSuspensa, itens]);
            setItens([]);
            notification.success({
                message: 'Sucesso',
                description: 'Transação suspensa.',
                duration: 2,
            });
        } else {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhuma transação para suspender.',
                duration: 2,
            });
        }
    };

    const handleRecuperar = () => {
        if (transacoesSuspensa.length > 0) {
            const ultimaSuspensa = transacoesSuspensa[transacoesSuspensa.length - 1];
            setItens(ultimaSuspensa);
            setTransacoesSuspensa(transacoesSuspensa.slice(0, -1));
            notification.success({
                message: 'Sucesso',
                description: 'Transação recuperada com sucesso.',
                duration: 2,
            });
        } else {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhuma transação suspensa.',
                duration: 2,
            });
        }
    };

    const saveSaleData = async (saleData: any, itensData: any) => {
        // Save to criardocumenmtos
        const responseDoc = await fetchWithToken(`${URL_BASE}/criardocumenmtos`, {
            method: 'POST',
            body: JSON.stringify({
                saleData: saleData,
                items: itensData,
                userId: userId,
                companyId: idEmpresa
            })
        });
    
        // Save to realizarVenda
        const responseVenda = await fetchWithToken(`${URL_BASE}/realizarVenda`, {
            method: 'POST',
            body: JSON.stringify({
                userId,
                items: itens,
                total: valorTotal,
                caixaId: caixaAberto?.id,
                clientName: clienteSelecionado?.nome || 'Cliente não identificado',
                updated_at: new Date().toISOString()
            }),
        });
    
        return { responseDoc, responseVenda };
    };
    
    // Update handleFinalizarVenda
    const handleFinalizarVenda = async () => {
        // Verifica se há itens, cliente e documento selecionado
        if (itens.length === 0) {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhum item para salvar.',
                duration: 2,
            });
            return;
        }
    
        if (!clienteSelecionado) {
            notification.warning({
                message: 'Aviso',
                description: 'Selecione um cliente para prosseguir.',
                duration: 2,
            });
            return;
        }
    
        if (!selectedDocumentType) {
            notification.warning({
                message: 'Aviso',
                description: 'Selecione o tipo de documento.',
                duration: 2,
            });
            return;
        }
    
        setIsSaving(true); // Inicia loading
        try {
            const saleData = {
                document_number: documentNumber,
                document_type: selectedDocumentType,
                series: serieEmVigor?.ano,
                client_code: clienteSelecionado?.codigo || 'Cliente não identificado',
                payment_condition: clienteSelecionado?.forma_pagamento || 'PRONTO PAGAMENTO',
                loading_location: empresa?.cidade || '',
                emission_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                user_id: userId,
                total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda), 0),
                iva_total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda * (item.iva/100)), 0)
            };
    
            const itensData = itens.map(item => ({
                code: item.codigo,
                descricao: item.descricao,
                batch: item.data_lote,
                quantity: Number(item.qty) || 0,
                unit_price: Number(item.preco_venda) || 0,
                medida: item.medida,
                discount: 0,
                iva: item.iva,
            }));
    
            await saveSaleData(saleData, itensData);
    
            notification.success({
                message: 'Sucesso',
                description: 'Venda finalizada com sucesso.',
                duration: 2,
            });
    
            // Após salvar, limpa a tabela e o cliente selecionado
            setItens([]);
            setClienteSelecionado(null);
            setSelectedItemStock(null); // Limpa o estoque do item selecionado
    
            // Atualiza os dados (artigos, caixa, etc.)
            await Promise.all([
                buscarArtigos(),
                buscarCaixaAberto()
            ]);
            
            // Chama para buscar o próximo número do documento e atualiza
            if (caixaAberto?.id && selectedDocumentType) {
                await fetchNextCodigo(caixaAberto.id, selectedDocumentType);
            }
    
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao finalizar venda.',
                duration: 3,
            });
        } finally {
            setIsSaving(false); // Encerra loading
        }
    };
    
    // Update handlePrintAndSave
    const handlePrintAndSave = async () => {
        if (itens.length === 0) {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhum item para salvar e imprimir.',
                duration: 2,
            });
            return;
        }
    
        setIsPrintingSaving(true); // Start loading
        try {
            // Prepare sale data
            const saleData = {
                document_number: documentNumber,
                document_type: selectedDocumentType,
                series: serieEmVigor?.ano,
                client_code: clienteSelecionado?.codigo || 'Cliente não identificado',
                payment_condition: clienteSelecionado?.forma_pagamento || 'PRONTO PAGAMENTO',
                loading_location: empresa?.cidade || '',
                emission_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                user_id: userId,
                total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda), 0),
                iva_total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda * (item.iva/100)), 0)
            };
    
            const itensData = itens.map(item => ({
                code: item.codigo,
                descricao: item.descricao,
                batch: item.data_lote,
                quantity: Number(item.qty) || 0,
                unit_price: Number(item.preco_venda) || 0,
                medida: item.medida,
                discount: 0,
                iva: item.iva,
            }));
    
            // Save data first
            await saveSaleData(saleData, itensData);
    
            // Then print based on printer type
            if (savedPrinter === 'a4') {
                await printFormData(
                    itens,
                    {
                        ...saleData,
                        items: itens.map(item => ({
                            code: item.codigo,
                            descricao: item.descricao,
                            quantity: item.qty,
                            unit_price: item.preco_venda,
                            medida: item.medida,
                            discount: 0,
                            iva: item.iva,
                        })),
                        nome: clienteSelecionado?.nome,
                        provincia: clienteSelecionado?.provincia,
                        distrito: clienteSelecionado?.distrito,
                        bairro: clienteSelecionado?.bairro,
                        nuit: clienteSelecionado?.nuit,
                    },
                    usuario?.nome,
                    empresa,
                    logo, // logo
                    documentNumber,
                    serieEmVigor?.ano,
                    saleData.iva_total,
                    0, // discount
                    saleData.total + saleData.iva_total,
                    saleData.emission_date
                );
            } else {
                const printContents = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            * { margin: 0; padding: 0; font-family: 'Arial', sans-serif; font-size: 10px; }
                            @page { margin: 0; width: 80mm; }
                            @media print { body { width: 72mm; margin: 0 auto; } }
                            .header { text-align: center; margin-bottom: 5mm; }
                            .header b { font-size: 14px; }
                            .divider { border-top: 1px dashed #000; margin: 3mm 0; }
                            .table { width: 100%; border-collapse: collapse; }
                            .table th, .table td { text-align: left; padding: 1mm; }
                            .amount { text-align: right; }
                            .total { margin-top: 2mm; text-align: right; font-weight: bold; }
                            .footer { text-align: center; margin-top: 5mm; font-size: 8px; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <b>${empresa?.descricao || ''}</b><br>
                            NUIT: ${empresa?.nuit || ''}<br>
                            ${empresa?.provincia || ''}, ${empresa?.cidade || ''}<br>
                            ${empresa?.bairro || ''}<br>
                            Tel: ${empresa?.telefone1 || ''}
                        </div>
                        
                        <div class="divider"></div>
                        
                        <div>
                            <b>${selectedDocumentType}</b> Nº ${documentNumber}<br>
                            Data: ${dayjs().format('DD/MM/YYYY HH:mm')}<br>
                            ${clienteSelecionado ? `
                                Cliente: ${clienteSelecionado.nome}<br>
                                NUIT: ${clienteSelecionado.nuit}<br>
                               
                            ` : 'Cliente não identificado'}
                        </div>
                        
                        <div class="divider"></div>
                        
                        <table class="table">
                            <tr>
                                <th>Descrição</th>
                                <th>Qtd</th>
                                <th>IVA%</th>
                                <th class="amount">Total</th>
                            </tr>
                            ${itens.map(item => {
  const quantidade = Number(item.qty) || 0;
  const preco = Number(item.preco_venda) || 0;
  const taxaIVA = Number(item.iva) || 0;
  const tipoIVA = (item.iva_type || 'jusante').toLowerCase();
  
  // Use a função que diferencia “montante” e “jusante”
  const totalComIVA = calcularTotalComIVA(preco, quantidade, taxaIVA, tipoIVA);

  return `
    <tr>
      <td>${item.descricao}</td>
      <td>${quantidade} x ${preco.toFixed(2)}</td>
      <td>${taxaIVA}%</td>
      <td class="amount">${totalComIVA.toFixed(2)} MT</td>
    </tr>`;
}).join('')}
                        </table>
                        
                        <div class="divider"></div>
                        

<div class="total">
  ${
    (() => {
      const totals = itens.reduce((acc, item) => {
          const quantidade = Number(item.qty) || 0;
          const preco = Number(item.preco_venda) || 0;
          const taxaIVA = Number(item.iva) || 0;
          const tipoIVA = (item.iva_type || 'jusante').toLowerCase();
          if (tipoIVA === 'montante') {
              return {
                  subtotal: acc.subtotal + (preco * quantidade),
                  ivaTotal: acc.ivaTotal,
                  total: acc.total + (preco * quantidade)
              };
          } else {
              const subtotal = preco * quantidade;
              const ivaValue = subtotal * (taxaIVA / 100);
              return {
                  subtotal: acc.subtotal + subtotal,
                  ivaTotal: acc.ivaTotal + ivaValue,
                  total: acc.total + subtotal + ivaValue
              };
          }
      }, { subtotal: 0, ivaTotal: 0, total: 0 });
      return `<p>Subtotal: ${totals.subtotal.toFixed(2)} MT</p>
              <p>Total IVA: ${totals.ivaTotal.toFixed(2)} MT</p>
              <p><b>Total Final: ${totals.total.toFixed(2)} MT</b></p>`;
    })()
  }
</div>
                        
                        <div class="divider"></div>
                        
                        <div class="footer">
                            <b>Obrigado pela preferência!</b><br>
                            Processado por: ${usuario?.nome || 'Sistema'}<br>
                            ${dayjs().format('DD/MM/YYYY HH:mm:ss')}
                        </div>
                    </body>
                    </html>
                `;
    
                const printWindow = window.open('', '_blank');
                if (printWindow) {
                    printWindow.document.write(printContents);
                    printWindow.document.close();
                    printWindow.focus();
                    setTimeout(() => {
                        printWindow.print();
                        printWindow.onafterprint = () => printWindow.close();
                    }, 500);
                }
            }
    
            notification.success({
                message: 'Sucesso',
                description: 'Documento salvo e impresso com sucesso!',
                duration: 3
            });
    
            // Reset states and refresh data
            setItens([]);
            setClienteSelecionado(null);
            setSelectedItemStock(null); // Clear selected item stock
            await Promise.all([
                buscarArtigos(),
                buscarCaixaAberto()
            ]);
    
            // Get next document number
            if (caixaAberto?.id && selectedDocumentType) {
                await fetchNextCodigo(caixaAberto.id, selectedDocumentType);
            }
    
        } catch (error: any) {
            console.error('Erro ao salvar e imprimir:', error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao criar documento',
                duration: 3
            });
        } finally {
            setIsPrintingSaving(false);
        }
    };

    const savePrinterConfiguration = async () => {
        if (!selectedPrinter || !idEmpresa) {
            notification.error({
                message: 'Erro',
                description: 'Selecione uma impressora e verifique se a empresa está selecionada.',
                duration: 3
            });
            return;
        }

        try {
            const response = await fetchWithToken(`${URL_BASE}/createPrinter`, {
                method: 'POST',
                body: JSON.stringify({
                    printerType: selectedPrinter,
                    companyId: idEmpresa
                })
            });

            notification.success({
                message: 'Sucesso',
                description: 'Configuração de impressora salva com sucesso.',
                duration: 2
            });

        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao salvar configuração da impressora',
                duration: 3
            });
        }
    };

    const handleSelectPrinter = async (type: 'pos' | 'a4') => {
        setSelectedPrinter(type);
        
        try {
            await fetchWithToken(`${URL_BASE}/createPrinter`, {
                method: 'POST',
                body: JSON.stringify({
                    printerType: type,
                    companyId: idEmpresa
                })
            });

            setSavedPrinter(type);
            notification.success({
                message: 'Selecionado',
                description: `Impressora ${type === 'pos' ? 'Térmica (POS)' : 'A4'} selecionada`,
                duration: 2
            });
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: 'Erro ao salvar configuração da impressora',
                duration: 3
            });
        }
    };

    const handleConfigurarImpressao = () => {
        Modal.info({
            title: 'Configuração de Impressão',
            content: (
                <Spin spinning={loadingPrinter}>
                    <div className="flex gap-4">
                        <Card
                            hoverable
                            style={{ width: 200 }}
                            onClick={() => handleSelectPrinter('pos')}
                            className={`cursor-pointer transition-all duration-300 ${
                                savedPrinter === 'pos' 
                                    ? 'border-blue-500 border-2 shadow-lg transform scale-105 bg-blue-50' 
                                    : 'border border-gray-200'
                            }`}
                        >
                            <div className="text-center relative">
                                {savedPrinter === 'pos' && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-sm">✓</span>
                                    </div>
                                )}
                                <PrinterOutlined style={{ 
                                    fontSize: '32px', 
                                    color: savedPrinter === 'pos' ? '#1890ff' : '#666',
                                    transition: 'color 0.3s'
                                }} />
                                <p className={`mt-2 font-medium ${savedPrinter === 'pos' ? 'text-blue-500' : ''}`}>
                                    Impressora Térmica (POS)
                                </p>
                                <p className="text-gray-500">80mm</p>
                            </div>
                        </Card>
                        
                        <Card
                            hoverable
                            style={{ width: 200 }}
                            onClick={() => handleSelectPrinter('a4')}
                            className={`cursor-pointer transition-all duration-300 ${
                                savedPrinter === 'a4' 
                                    ? 'border-blue-500 border-2 shadow-lg transform scale-105 bg-blue-50' 
                                    : 'border border-gray-200'
                            }`}
                        >
                            <div className="text-center relative">
                                {savedPrinter === 'a4' && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-sm">✓</span>
                                    </div>
                                )}
                                <PrinterOutlined style={{ 
                                    fontSize: '32px', 
                                    color: savedPrinter === 'a4' ? '#1890ff' : '#666',
                                    transition: 'color 0.3s'
                                }} />
                                <p className={`mt-2 font-medium ${savedPrinter === 'a4' ? 'text-blue-500' : ''}`}>
                                    Impressora A4
                                </p>
                                <p className="text-gray-500">210mm x 297mm</p>
                            </div>
                        </Card>
                    </div>
                </Spin>
            ),
            okText: 'Fechar',
            width: 500
        });
    };

    const handleChangeDocumento = () => {
        Modal.confirm({
            title: 'Alterar Documento',
            content: (
                <div>
                    <Select
                        style={{ width: '100%' }}
                        value={selectedDocumentType}
                        onChange={async (value) => {
                            setSelectedDocumentType(value);
                            updateDocumentTitle(value);
                            
                            // Fetch next number for the selected document type
                            if (caixaAberto?.id) {
                                try {
                                    setLoading(true);
                                    const response = await fetchWithToken(
                                        `${URL_BASE}/autocodeVendas/${caixaAberto.id}/${value}`,
                                        {
                                            method: 'GET'
                                        }
                                    );

                                    if (response.nextCode) {
                                        setDocumentNumber(response.nextCode.toString());
                                        setNextNumber(response.nextCode.toString());
                                    }
                                } catch (error: any) {
                                    notification.error({
                                        message: 'Erro',
                                        description: error.message || "Erro ao buscar próximo código",
                                        duration: 3
                                    });
                                } finally {
                                    setLoading(false);
                                }
                            }
                        }}
                        disabled={botoesDesabilitados}
                    >
                        <Option value="VD">VD</Option>
                        <Option value="Factura">Factura</Option>
                        <Option value="Proforma">Proforma</Option>
                        <Option value="Factura-VD">Factura/Recibo</Option>
                        <Option value="Guia de Marcha">Guia de Marcha</Option>
                        <Option value="Nota de Credito">Nota de Crédito</Option>
                        <Option value="Nota de Debito">Nota de Débito</Option>
                        <Option value="Encomenda">Encomenda</Option>
                    </Select>
                    {loading && <Spin style={{ marginTop: 10 }} />}
                </div>
            ),
            onOk() {
                notification.success({
                    message: 'Sucesso',
                    description: 'Tipo de documento alterado com sucesso.',
                    duration: 2,
                });
            },
            okText: 'Confirmar',
            cancelText: 'Cancelar'
        });
    };

    const updateDocumentTitle = (documentType: string) => {
        switch(documentType) {
            case "VD":
                setDocumentTitle("Venda a Dinheiro");
                break;
            case "Factura":
                setDocumentTitle("Factura");
                break;
            case "Proforma":
                setDocumentTitle("Factura Proforma");
                break;
            case "Factura-VD":
                setDocumentTitle("Factura/Recibo");
                break;
            case "Guia de Marcha":
                setDocumentTitle("Guia de Marcha");
                break;
            case "Nota de Credito":
                setDocumentTitle("Nota de Crédito");
                break;
            case "Nota de Debito":
                setDocumentTitle("Nota de Débito");
                break;
            case "Encomenda":
                setDocumentTitle("Encomenda");
                break;
            default:
                setDocumentTitle("Venda a Dinheiro");
        }
    };

    const handleDevolucoes = () => {
        notification.info({
            message: 'Info',
            description: 'Adicionando item de devolução.',
            duration: 2,
        });
    };
    const handleAbrirGaveta = () => {
        notification.error({
            message: 'Erro',
            description: 'Gaveta não disponível ou não reconhecida. Contacte o suporte técnico.',
            duration: 5,
        });
    };

    const handleCaixaPequena = async () => {
        if (!caixaAberto) {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhum caixa aberto',
                duration: 3
            });
            return;
        }
        
        try {
            await buscarHistoricoCaixa();
            setHistoricoModalVisivel(true);
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao buscar histórico do caixa',
                duration: 3
            });
        }
    };


    const onStart = (event: DraggableEvent, data: DraggableData) => {
        setIsArrastavel(true);
    };


    const colunas = [
        {
            title: 'Código',
            dataIndex: 'code',
            key: 'code',
        },
        {
            title: 'Descrição',
            dataIndex: 'descricao',
            key: 'descricao',
            render: (_: any, record: Item) => (
                <span style={{ 
                    color: record.estoque_reposicao <= record.estoque_minimo ? '#ff4d4f' : 'inherit',
                    fontWeight: record.estoque_reposicao <= record.estoque_minimo ? 'bold' : 'normal'
                }}>
                    {record.descricao}
                    {record.estoque_reposicao <= record.estoque_minimo && (
                        <Tag color="error" style={{ marginLeft: 8 }}>
                            Estoque Baixo
                        </Tag>
                    )}
                </span>
            )
        },
        {
            title: 'Localização',
            dataIndex: 'armazem',
            key: 'armazem',
        },
        {
            title: 'IVA',
            dataIndex: 'iva',
            key: 'iva',
            render: (_: any, record: any) => (
                <div>
                    <span>{record.iva}%</span>
                    <br />
                    <small style={{ color: '#666' }}>
                        {record.iva_type === 'montante' ? 'IVA incluído' : 'IVA acrescido'}
                    </small>
                </div>
            )
        },
        {
            title: 'Preço Unit.',
            dataIndex: 'preco_venda',
            key: 'preco_venda',
            render: (_: any, record: Item) => (
                <InputNumber
                    value={record.preco_venda}
                    disabled
                    style={{ width: '100%' }}
                />
            )
        },
        {
            title: 'Qtd.',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (qty: number, record: Item) => (
                <InputNumber
                    min={1}
                    value={qty}
                    onChange={(valor) => handleQuantidadeChange(valor, record)}
                    style={{ width: '100%', margin: 0 }}
                    disabled={botoesDesabilitados}
                />
            ),
        },
        {
            title: 'Total Líquido',
            dataIndex: 'netTotal',
            key: 'netTotal',
            render: (_: any, record: Item) => {
                const quantidade = Number(record.qty) || 0;
                const preco = Number(record.preco_venda) || 0;
                const taxaIVA = Number(record.iva) || 0;
                const tipoIVA = record.iva_type || 'jusante';
                const totalLiquido = calcularTotalComIVA(preco, quantidade, taxaIVA, tipoIVA);
                return formatarMoeda(totalLiquido);
            }
        },
        {
            title: 'Ações',
            key: 'actions',
            render: (_: any, record: Item) => (
                <Button
                    type="primary"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleRemoverItem(record.id)}
                    style={{ padding: '1px 8px', margin: 0 }}
                    disabled={botoesDesabilitados}
                >
                    Remover
                </Button>
            ),
        },
    ];

    const handleSelecionarProduto = (produto: Item) => {
        console.log('Item selecionado:', produto);
        
        if (produto.estoque_reposicao <= 0) {
            notification.error({
                message: 'Erro',
                description: `O item "${produto.descricao}" não possui estoque disponível.`,
                duration: 3,
            });
            return;
        }
        
        // Verifique duplicação pelo código do produto
        const itemExiste = itens.some(item => item.codigo === produto.codigo || item.code === produto.codigo);
        setSelectedItemStock(produto.estoque_reposicao);
        
        if (itemExiste) {
            notification.warning({
                message: 'Aviso',
                description: 'Este item já foi adicionado.',
                duration: 2,
            });
            return;
        }
        
        // Cria o novo item sem duplicar
        const novoItem: Item = {
            ...produto,
            id: uuidv4(), // gera novo id apenas para diferenciar o registro em lista
            qty: QUANTIDADE_PADRAO,
            codigo: produto.codigo || produto.code,
            code: produto.codigo || produto.code,
            iva: activeIva !== null ? activeIva : Number(produto.iva) || 0,
            iva_type: produto.iva_type || 'jusante'
        };
        
        // Armazena o tipo de IVA
        setItemVatTypes(prev => ({
            ...prev,
            [produto.codigo]: produto.iva_type as 'montante' | 'jusante'
        }));
        
        setItens(prevItens => [...prevItens, novoItem]);
        setIsModalVisivel(false);
    };

    // Add state for selected item stock
  

    const handleAbrirCaixa = async () => {
      
    
        try {
            await fetchWithToken(`${URL_BASE}/caixa/abrir`, {
                method: 'POST',
                body: JSON.stringify({
                    empresa_id: idEmpresa,
                    user_id: userId,
                    saldo_inicial: saldoInicial || 0,
                }),
            });
    
            notification.success({
                message: 'Sucesso',
                description: 'Caixa aberto com sucesso.',
                duration: 2,
            });
    
            setIsModalAberturaFechoCaixa(false);
            
            // Load all necessary data after opening the cash register
            await Promise.all([
                buscarCaixaAberto(),
                buscarArtigos(),
                buscarClientes(),
                buscarSerieEmVigor()
            ]);
    
            setSaldoInicial(undefined);
            setBotoesDesabilitados(false);
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao abrir caixa',
                duration: 3,
            });
        }
    };

    const handleFecharCaixa = async () => {
        if (itens.length > 0) {
            notification.error({
                message: 'Erro',
                description: 'Existem itens pendentes no carrinho. Finalize ou remova-os antes de fechar o caixa.',
                duration: 3,
            });
            return;
        }
    
        try {
            // Get current balance before closing
            const historicoCaixaAtual = await fetchWithToken(`${URL_BASE}/history/${caixaAberto?.id}`);
            const saldoAtual = historicoCaixaAtual?.saldo_atual || 0;
    
            await fetchWithToken(`${URL_BASE}/caixa/fechar/${caixaAberto?.id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    saldo_final: saldoAtual, // Using current balance as final balance
                    fechado_em: dayjs().format('YYYY-MM-DDTHH:mm:ssZ'),
                }),
            });
    
            notification.success({
                message: 'Sucesso',
                description: 'Caixa fechado com sucesso.',
                duration: 2,
            });
    
            setIsModalAberturaFechoCaixa(false);
            await buscarCaixaAberto();
            
            // Reset all states
            setClienteSelecionado(null);
            setSaldoFinal(undefined);
            setBotoesDesabilitados(true);
            setItens([]);
            
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao fechar caixa',
                duration: 3,
            });
        }
    };

    const handleAberturaFechoModal = () => {
        setIsModalAberturaFechoCaixa(true);
        if (caixaAberto) {
            setSaldoFinal(undefined)
        } else {
            setSaldoInicial(undefined)
        }
    };

    const handleCancelAberturaFechoCaixa = () => {
        setIsModalAberturaFechoCaixa(false);
    }

    const handlePrintAndSaveReceipt = async () => {
        if (itens.length === 0) {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhum item para salvar e imprimir.',
                duration: 2,
            });
            return;
        }
    
        try {
            // Prepare sale data
            const saleData = {
                document_number: documentNumber,
                document_type: selectedDocumentType,
                series: serieEmVigor?.ano,
                client_code: clienteSelecionado?.codigo || 'Cliente não identificado',
                payment_condition: clienteSelecionado?.forma_pagamento || 'PRONTO PAGAMENTO',
                loading_location: empresa?.cidade || '',
                emission_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                user_id: userId,
                total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda), 0),
                iva_total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda * 0.17), 0)
            };
    
            const itensData = itens.map(item => ({
                code: item.codigo,
                descricao: item.descricao,
                batch: item.data_lote,
                quantity: Number(item.qty) || 0,
                unit_price: Number(item.preco_venda) || 0,
                medida: item.medida,
                discount: 0,
                iva: item.iva,
            }));
    
            // Save first to both endpoints
            await saveSaleData(saleData, itensData);
    
            // Then handle printing based on printer type
            if (savedPrinter === 'a4') {
                // Use Receipt.tsx for A4 format
                await printFormData(
                    itens,
                    {
                        ...saleData,
                        items: itens.map(item => ({
                            code: item.codigo,
                            descricao: item.descricao,
                            quantity: item.qty,
                            unit_price: item.preco_venda,
                            medida: item.medida,
                            discount: 0,
                            iva: item.iva,
                        })),
                        nome: clienteSelecionado?.nome,
                        provincia: clienteSelecionado?.provincia,
                        distrito: clienteSelecionado?.distrito,
                        bairro: clienteSelecionado?.bairro,
                        nuit: clienteSelecionado?.nuit,
                    },
                    usuario?.nome,
                    empresa,
                    logo, // logo
                    documentNumber,
                    serieEmVigor?.ano,
                    saleData.iva_total,
                    0, // discount
                    saleData.total + saleData.iva_total,
                    saleData.emission_date
                );
            } else {
                // POS printing logic
                // ...existing POS printing code...
            }
    
            notification.success({
                message: 'Sucesso',
                description: 'Documento salvo e impresso com sucesso!',
                duration: 3
            });
    
            // Reset states and refresh data
            setItens([]);
            setClienteSelecionado(null);
            await Promise.all([
                buscarArtigos(),
                buscarCaixaAberto()
            ]);
    
            // Get next document number
            if (caixaAberto?.id && selectedDocumentType) {
                await fetchNextCodigo(caixaAberto.id, selectedDocumentType);
            }
    
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao criar documento',
                duration: 3
            });
        }
    };

    const handleClienteSelect = (clienteId: number, option: any) => {
        const cliente = option.cliente;
        setClienteSelecionado({
            id: cliente.id,
            codigo: cliente.codigo,
            nome: cliente.nome,
            provincia: cliente.provincia,
            distrito: cliente.distrito,
            bairro: cliente.bairro,
            numero: cliente.numero,
            nuit: cliente.nuit,
            telefone1: cliente.telefone1,
            telefone2: cliente.telefone2,
            email: cliente.email,
            tipo_pagamento: cliente.tipo_pagamento,
            forma_pagamento: cliente.forma_pagamento,
            credito: cliente.credito,
            created_at: cliente.created_at,
            updated_at: cliente.updated_at
        });
    };

    const fetchNextCodigo = async (id: any, documentType: string) => {
        try {
            setLoading(true);
            console.log("Buscando próximo código para:", id, documentType);

            const response = await fetchWithToken(
                `${URL_BASE}/autocodeVendas/${id}/${documentType}`,
                {
                    method: 'GET'
                }
            );

            if (response.nextCode) {
                setDocumentNumber(response.nextCode.toString());
                setNextNumber(response.nextCode.toString());
                console.log(`Próximo código: ${response.nextCode}`);
            }

        } catch (error: any) {
            console.error("Erro ao buscar próximo código:", error);
            notification.error({
                message: 'Erro',
                description: error.message || "Erro ao buscar próximo código",
                duration: 3
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDocumentTypeChange = async (value: string) => {
        setSelectedDocumentType(value);
        updateDocumentTitle(value);
        
        // Fetch next number for the selected document type
        if (idEmpresa) {
            try {
                setLoading(true);
                const response = await fetchWithToken(
                    `${URL_BASE}/autocodeVendas/${idEmpresa}/${value}`,
                    {
                        method: 'GET'
                    }
                );

                if (response.nextCode) {
                    setDocumentNumber(response.nextCode.toString());
                    setNextNumber(response.nextCode.toString());
                    console.log(`Próximo código para ${value}: ${response.nextCode}`);
                }
            } catch (error: any) {
                notification.error({
                    message: 'Erro',
                    description: error.message || "Erro ao buscar próximo código",
                    duration: 3
                });
            } finally {
                setLoading(false);
            }
        }
    };

    const handleFetch = async (value: string) => {
        if (!value || !idEmpresa) return;
        if (!selectedDocumentType) {
            notification.warning({
                message: 'Aviso',
                description: 'Selecione o tipo de documento',
                duration: 3
            });
            return;
        }
    
        try {
            setLoading(true);
            console.log('Buscando documento:', {
                numero: value,
                tipo: selectedDocumentType,
                empresa: idEmpresa
            });
    
            const response = await fetchWithToken(
                `${URL_BASE}/sales/${value}/${selectedDocumentType}/${idEmpresa}`,
                { method: 'GET' }
            );
    
            if (response && response.salesWithItems && response.salesWithItems.length > 0) {
                const sale = response.salesWithItems[0];
                console.log('Documento encontrado:', sale);
    
                // Map items with correct calculations
                const itensCorrigidos = sale.items.map((item: any) => ({
                    ...item,
                    qty: Number(item.quantity) || 0,
                    preco_venda: Number(item.unit_price) || 0,
                    netTotal: (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
                }));
    
                // Set items
                setItens(itensCorrigidos);
    
                // Set complete client data
                const clienteData: Cliente = {
                    id: sale.id,
                    codigo: sale.codigo,
                    nome: sale.nome,
                    provincia: sale.provincia,
                    distrito: sale.distrito,
                    bairro: sale.bairro,
                    numero: sale.numero,
                    nuit: sale.nuit,
                    telefone1: sale.telefone1,
                    telefone2: sale.telefone2,
                    email: sale.email,
                    tipo_pagamento: sale.tipo_pagamento,
                    forma_pagamento: sale.forma_pagamento,
                    credito: null,
                    created_at: sale.created_at,
                    updated_at: sale.updated_at
                };
    
                setClienteSelecionado(clienteData);
                setSelectedDocumentType(sale.document_type);
                setDocumentNumber(sale.document_number);
    
                // Update document date
                if (sale.emission_date) {
                    const formattedDate = dayjs(sale.emission_date).format('DD/MM/YYYY');
                    // You might want to add a state for the emission date if needed
                    // setEmissionDate(formattedDate);
                }
    
                notification.success({
                    message: 'Sucesso',
                    description: 'Documento encontrado',
                    duration: 2
                });
            } else {
                console.log('Nenhum documento encontrado:', {
                    numero: value,
                    tipo: selectedDocumentType
                });
                notification.warning({
                    message: 'Aviso',
                    description: 'Nenhum documento encontrado com este número',
                    duration: 3
                });
                setResponseData(false);
            }
        } catch (error: any) {
            console.error("Erro ao buscar documento:", error);
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao buscar documento',
                duration: 3
            });
            setResponseData(false);
        } finally {
            setLoading(false);
        }
    };

    const handlePrintOnly = async () => {
        if (itens.length === 0) {
            notification.warning({
                message: 'Aviso',
                description: 'Nenhum item para imprimir.',
                duration: 2,
            });
            return;
        }
    
        try {
            // Prepare print data without saving
            const printData = {
                document_number: documentNumber,
                document_type: selectedDocumentType,
                series: serieEmVigor?.ano,
                client_code: clienteSelecionado?.codigo || 'Cliente não identificado',
                payment_condition: clienteSelecionado?.forma_pagamento || 'PRONTO PAGAMENTO',
                loading_location: empresa?.cidade || '',
                emission_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                user_id: userId,
                total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda), 0),
                iva_total: itens.reduce((acc, item) => acc + (item.qty * item.preco_venda * 0.17), 0),
               nuit: clienteSelecionado?.nuit || '',
               provincia: clienteSelecionado?.provincia || '',
               distrito: clienteSelecionado?.distrito || '',
               bairro: clienteSelecionado?.bairro || '',
            };
    
            // Check printer type and print accordingly
            if (savedPrinter === 'a4') {
                // Use Receipt.tsx for A4 format
                await printFormData(
                    itens,
                    {
                        ...printData,
                        items: itens.map(item => ({
                            code: item.codigo,
                            descricao: item.descricao,
                            quantity: item.qty,
                            unit_price: item.preco_venda,
                            medida: item.medida,
                            discount: 0,
                            iva: item.iva,
                        })),
                        nome: clienteSelecionado?.nome,
                        provincia: clienteSelecionado?.provincia,
                        distrito: clienteSelecionado?.distrito,
                        bairro: clienteSelecionado?.bairro,
                        nuit: clienteSelecionado?.nuit,
                    },
                    usuario?.nome,
                    empresa,
                    logo, // logo
                    documentNumber,
                    serieEmVigor?.ano,
                    printData.iva_total,
                    0, // discount
                    printData.total + printData.iva_total,
                    printData.emission_date
                );
            } else {
                // Use POS format
                const printContents = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            * {
                margin: 0;
                padding: 0;
                font-family: 'Arial', sans-serif;
                font-size: 10px;
            }
            
            @page {
                margin: 0;
                width: 80mm;
            }

            @media print {
                body { width: 72mm; margin: 0 auto; }
            }

            .header {
                text-align: center;
                margin-bottom: 5mm;
            }

            .header b {
                font-size: 14px;
            }

            .divider {
                border-top: 1px dashed #000;
                margin: 3mm 0;
            }

            .table {
                width: 100%;
                border-collapse: collapse;
            }

            .table th, .table td {
                text-align: left;
                padding: 1mm;
            }

            .amount {
                text-align: right;
            }

            .total {
                margin-top: 2mm;
                text-align: right;
                font-weight: bold;
            }

            .footer {
                text-align: center;
                margin-top: 5mm;
                font-size: 8px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <b>${empresa?.descricao || ''}</b><br>
            NUIT: ${empresa?.nuit || ''}<br>
            ${empresa?.provincia || ''}, ${empresa?.cidade || ''}<br>
            ${empresa?.bairro || ''}<br>
            Tel: ${empresa?.telefone1 || ''}
        </div>
        
        <div class="divider"></div>
        
        <div>
            <b>${selectedDocumentType}</b> Nº ${documentNumber}<br>
            Data: ${dayjs().format('DD/MM/YYYY HH:mm')}<br>
            ${clienteSelecionado ? `
                Cliente: ${clienteSelecionado.nome}<br>
                NUIT: ${clienteSelecionado.nuit}<br>

            ` : 'Cliente não identificado'}
        </div>
        
        <div class="divider"></div>
        
        <table class="table">
            <tr>
                <th>Descrição</th>
                <th>Qtd</th>
                <th>IVA%</th>
                <th class="amount">Total</th>
            </tr>
            ${itens.map(item => {
                const quantidade = Number(item.qty) || 0;
                const preco = Number(item.preco_venda) || 0;
                const taxaIVA = Number(item.iva) || 0;
                const tipoIVA = item.iva_type || 'jusante';
                
                const totalComIVA = calcularTotalComIVA(preco, quantidade, taxaIVA, tipoIVA);
                
                return `
                <tr>
                    <td>${item.descricao}</td>
                    <td>${quantidade} x ${preco.toFixed(2)}</td>
                    <td>${taxaIVA}%</td>
                    <td class="amount">${totalComIVA.toFixed(2)} MT</td>
                </tr>`;
            }).join('')}
        </table>
        
        <div class="divider"></div>
        
        <div class="total">
            ${(() => {
                const totals = itens.reduce((acc, item) => {
                    const quantidade = Number(item.qty) || 0;
                    const preco = Number(item.preco_venda) || 0;
                    const taxaIVA = Number(item.iva) || 0;
                    const tipoIVANormalizado = (item.iva_type || 'jusante').toLowerCase() as 'montante' | 'jusante';
    
                      if (tipoIVANormalizado === 'montante') {
                        // Para IVA a montante (incluído)
                        const totalComIVA = preco * quantidade;
                        const baseValue = totalComIVA / (1 + taxaIVA / 100);
                        const ivaValue = totalComIVA - baseValue;
                        
                        return {
                            subtotal: acc.subtotal + baseValue,
                            ivaTotal: acc.ivaTotal + ivaValue,
                            total: acc.total + totalComIVA
                        };
                    } else {
                        // Para IVA a jusante (adicionado)
                        const subtotal = preco * quantidade;
                        const ivaValue = subtotal * (taxaIVA / 100);
                        
                        return {
                            subtotal: acc.subtotal + subtotal,
                            ivaTotal: acc.ivaTotal + ivaValue,
                            total: acc.total + subtotal + ivaValue
                        };
                    }
                }, { subtotal: 0, ivaTotal: 0, total: 0 });
    
                return `
                   <p> Subtotal: ${totals.subtotal.toFixed(2)} MT</p><br>
                   <p> Total IVA: ${totals.ivaTotal.toFixed(2)} MT</p><br>
                   </p> <b>Total Final: ${totals.total.toFixed(2)} MT</p> </b>
                `;
            })()}
        </div>
        
        <div class="divider"></div>
        
        <div class="footer">
            <b>Obrigado pela preferência!</b><br>
            Processado por: ${usuario?.nome || 'Sistema'}<br>
            ${dayjs().format('DD/MM/YYYY HH:mm:ss')}
        </div>
    </body>
    </html>
`;

                const printWindow = window.open('', '_blank');
                if (printWindow) {
                    printWindow.document.write(printContents);
                    printWindow.document.close();
                    printWindow.focus();
                    printWindow.print();
                    printWindow.onafterprint = () => {
                        printWindow.close();
                    };
                }
            }
    
        } catch (error: any) {
            notification.error({
                message: 'Erro',
                description: error.message || 'Erro ao imprimir documento',
                duration: 3
            });
        }
    };

    // Define the IVA type constants
    type IvaType = 'montante' | 'jusante';

    // Create form instance
    const [form] = Form.useForm();

    // Update the handleArticleSelect function
    const handleArticleSelect = (value: string, index: number) => {
        const selectedArticle = produtos.find((a) => a.codigo === value);
        if (selectedArticle) {
            // Get current items
            const items = form.getFieldValue('items') || [];
            
            // Update specific item
            items[index] = {
                code: selectedArticle.codigo,
                descricao: selectedArticle.descricao,
                unitPrice: selectedArticle.preco_compra ? Number(selectedArticle.preco_compra) : 0,
                quantity: 1,
                // Use activeIva if exists, otherwise use selectedArticle's IVA
                iva: activeIva !== null ? activeIva : Number(selectedArticle.iva),
                // Keep the original IVA type from the selectedArticle
                iva_type: selectedArticle.iva_type || 'jusante',
                discount: 0,
                medida: selectedArticle.medida
            };

            // Store IVA type
            setItemVatTypes(prev => ({
                ...prev,
                [selectedArticle.codigo]: selectedArticle.iva_type as IvaType
            }));

            form.setFieldsValue({ items });
            calculateSummary(items);
        }
    };

    // Update calculateSummary to handle both IVA types correctly
    const calculateSummary = (items: any[] = []) => {
        try {
            if (!Array.isArray(items)) return;

            const summaryData = items.reduce((acc, item) => {
                if (!item) return acc;

                const quantity = Number(item?.qty) || 0;
                const unitPrice = Number(item?.preco_venda) || 0;
                const itemIvaRate = (Number(item?.iva) || 0) / 100;
                const itemDiscount = (Number(item?.discount) || 0) / 100;
                const itemVatType = itemVatTypes[item.code] || 'jusante';

                let baseValue: number;
                let ivaValue: number;
                let totalWithVAT: number;

                const subtotal = quantity * unitPrice;

                if (itemVatType === 'jusante') {
                    // IVA is added to price (IVA a Jusante)
                    baseValue = subtotal;
                    ivaValue = baseValue * itemIvaRate;
                    totalWithVAT = baseValue + ivaValue;
                } else {
                    // IVA is included in price (IVA a Montante)
                    totalWithVAT = subtotal;
                    baseValue = totalWithVAT / (1 + itemIvaRate);
                    ivaValue = totalWithVAT - baseValue;
                }

                const discountValue = totalWithVAT * itemDiscount;

                return {
                    merchandise: acc.merchandise + baseValue,
                    iva: acc.iva + ivaValue,
                    discount: acc.discount + discountValue,
                    total: acc.total + (totalWithVAT - discountValue)
                };
            }, { merchandise: 0, iva: 0, discount: 0, total: 0 });

            setSummary(summaryData);
        } catch (error) {
            console.error('Erro ao calcular resumo:', error);
        }
    };

   

// Helper function: preço + IVA (a jusante) ou preço com IVA incluído (a montante)
const calcularTotalComIVA = (
  preco: number,
  quantidade: number,
  taxaIVA: number,
  tipoIVA: string
) => {
  const tipoIVANormalizado = (tipoIVA || 'jusante').toLowerCase() as 'montante' | 'jusante';
  const subtotal = preco * quantidade;
  if (tipoIVA === 'montante') {
    // Preço já inclui o IVA, não somar adicionalmente
    return subtotal; 
  } else {
    // Adiciona IVA ao preço base
    const valorIVA = subtotal * (taxaIVA / 100);
    return subtotal + valorIVA;
  }
};

    return (
        <Layout style={{ height: '100vh', backgroundColor: "#f0f2f5" }}>
            <Sider theme="light" width={200} style={{ backgroundColor: "#e8eaed" }}>
                <Menu mode="inline" style={{ height: '100%', backgroundColor: "#e8eaed" }}>
                    <Menu.ItemGroup
                        title={
                            <span>
                                <SettingOutlined /> Sistema
                            </span>
                        }
                    >
                        <Menu.Item 
                            key="1" 
                            icon={<FileOutlined />} 
                            onClick={() => setIsModalVisivel(true)} 
                            disabled={botoesDesabilitados}
                        >
                            Adicionar Artigos
                        </Menu.Item>
                        <Menu.Item 
                            key="12" 
                            icon={<DollarOutlined />} 
                            onClick={handleAberturaFechoModal}
                        >
                            {caixaAberto ? "Fechar Caixa" : "Abrir Caixa"}
                        </Menu.Item>
                    </Menu.ItemGroup>
                    <Menu.ItemGroup
                        title={
                            <span>
                                <ProfileOutlined /> Documentos
                            </span>
                        }
                    >
                        <Menu.Item key="0" icon={<PlusOutlined />} onClick={handleNovo} disabled={botoesDesabilitados}>Novo</Menu.Item>
                        <Menu.Item key="2" icon={<SaveOutlined />} onClick={handleFinalizarVenda} disabled={botoesDesabilitados}>Guardar</Menu.Item>
                        <Menu.Item key="4" icon={<PauseOutlined />} onClick={handleSuspender} disabled={botoesDesabilitados}>Suspender</Menu.Item>
                        <Menu.Item key="5" icon={<ReloadOutlined />} onClick={handleRecuperar} disabled={botoesDesabilitados}>Recuperar</Menu.Item>

                        <Menu.Item key="7" icon={<FolderOpenOutlined />} onClick={handleConfigurarImpressao} disabled={botoesDesabilitados}>
                            Configuração de Impressão
                        </Menu.Item>
                        <Menu.Item key="8" icon={<FileSyncOutlined />} onClick={handleChangeDocumento} disabled={botoesDesabilitados}>
                            Alterar Documento
                        </Menu.Item>
                        <Menu.Item key="9" icon={<ArrowDownOutlined />} onClick={handleDevolucoes} disabled={botoesDesabilitados}>
                            Devoluções
                        </Menu.Item>
                        <Menu.Item key="10" icon={<ArrowUpOutlined />} onClick={handleAbrirGaveta} disabled={botoesDesabilitados}>
                            Abrir Gaveta
                        </Menu.Item>
                        <Menu.Item 
                            key="save-and-print" 
                            icon={<SaveOutlined />} 
                            onClick={handlePrintAndSave}
                            disabled={botoesDesabilitados}
                            style={{ backgroundColor: '#1890ff', color: '#fff' }}
                        >
                            Guardar e Imprimir
                        </Menu.Item>
                        <Menu.Item 
                            key="print-only" 
                            icon={<PrinterOutlined />} 
                            onClick={handlePrintOnly}
                            disabled={botoesDesabilitados}
                            style={{ backgroundColor: '#52c41a', color: '#fff' }}
                        >
                            Imprimir
                        </Menu.Item>
                    </Menu.ItemGroup>
                    <Menu.ItemGroup
                        title={
                            <span>
                                <UserOutlined /> Outros
                            </span>
                        }
                    >
                        <Menu.Item key="11" icon={<DollarOutlined />} onClick={handleCaixaPequena} disabled={botoesDesabilitados}>
                            Caixa Pequena
                        </Menu.Item>
                    </Menu.ItemGroup>
                </Menu>
            </Sider>
            <Layout style={{ backgroundColor: "#f0f2f5" }}>
                <Header style={{ 
                    background: '#e6f7ff', // Light blue background
                    padding: 16, 
                    display: "flex", 
                    justifyContent: "space-between",
                    alignItems: "center",
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <ArrowLeftOutlined style={{ color: "black", fontSize: 22, marginRight: 20 }} onClick={router.back} />
                        <Title level={4}>{documentTitle}</Title>
                        <Select
                            style={{ width: 200 }}
                            value={selectedDocumentType}
                            onChange={handleDocumentTypeChange}
                            disabled={botoesDesabilitados}
                        >
                            <Option value="VD">VD</Option>
                            <Option value="Factura">Factura</Option>
                            <Option value="Proforma">Proforma</Option>
                            <Option value="Factura-VD">Factura/Recibo</Option>
                            <Option value="Guia de Marcha">Guia de Marcha</Option>
                            <Option value="Nota de Credito">Nota de Crédito</Option>
                            <Option value="Nota de Debito">Nota de Débito</Option>
                            <Option value="Encomenda">Encomenda</Option>
                        </Select>
                        {serieEmVigor && (
                            <div style={{ marginLeft: 20 }}>
                                <Text strong>Série: <Tag color="blue">{serieEmVigor.descricao} ({serieEmVigor.ano})</Tag></Text>
                            </div>
                        )}
                        {caixaAberto && (
                            <>
                                <div style={{ marginLeft: 20 }}>
                                    <Text strong>Caixa: <Tag color="blue">Aberto</Tag></Text>
                                </div>
                                <div style={{ marginLeft: 20 }}>
                                    <Select
                                        showSearch
                                        style={{ width: 300 }}
                                        placeholder="Selecionar cliente"
                                        optionFilterProp="children"
                                        disabled={botoesDesabilitados}
                                        value={clienteSelecionado?.id}
                                        onChange={handleClienteSelect}
                                        loading={buscandoClientes}
                                        filterOption={(input, option) =>
                                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                        }
                                        options={clienteS.map(cliente => ({
                                            value: cliente.id,
                                            label: `${cliente.nome} - ${cliente.codigo} (NUIT: ${cliente.nuit})`,
                                            cliente: cliente // Mantém os dados completos do cliente
                                        }))}
                                    />
                                </div>
                            </>
                        )}
                        {!caixaAberto && (
                            <div style={{ marginLeft: 20 }}>
                                <Text strong>Caixa: <Tag color="blue">Fechado</Tag></Text>
                            </div>
                        )}
                    </div>

                    <div style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "16px",
                        marginLeft: "auto" 
                    }}>
                        <Space split={<Divider type="vertical" />}>
                            <span>
                                <UserOutlined /> {usuario?.nome || 'Usuário'}
                            </span>
                            <span>
                                {empresa?.descricao || 'Empresa'}
                            </span>
                            <span>
                                <ClockCircleOutlined /> {currentTime.format('DD/MM/YYYY HH:mm')}
                            </span>
                        </Space>
                        <Button 
  type="primary" 
  onClick={() => { 
    if (caixaAberto) {
      notification.error({
        message: 'Atenção',
        description: 'Por favor, feche o caixa antes de Sair.',
        duration: 3
      });
    } else {
        localStorage.removeItem('user');
        localStorage.removeItem('conpanyData')
      logout(); 
      router.push('/'); 
    }
  }}
>
  Sair
</Button>
                    </div>
                </Header>
                <Content style={{ margin: '16px', backgroundColor: "#f0f2f5", display: 'flex', flexDirection: 'column' }}>
                    <div className="flex justify-between mb-4">
                        <div style={{ marginTop: 10 }}>
                          
                            <Form.Item label="Nº Doc">
                                <InputNumber
                                    value={documentNumber ? Number(documentNumber) : undefined}
                                    onChange={(value) => {
                                        const strValue = value ? String(value) : '';
                                        setDocumentNumber(strValue);
                                        if (strValue) {
                                            handleFetch(strValue);
                                        }
                                    }}
                                    min={1}
                                    disabled={botoesDesabilitados}
                                    controls={{ upIcon: true, downIcon:true }}
                                    style={{ width: 120 }}
                                />
                                {loading && <Spin style={{ marginLeft: 10 }} />}
                            </Form.Item>
                            <br />
                            <Text strong>Data: <Tag color="Blue">{dayjs().format('DD/MM/YYYY')}</Tag></Text>
                        </div>
                        <div>
                            <Title level={3} style={{ color: '#1890ff', margin: 0, fontSize: '28px' }}>
                                {formatarMoeda(valorTotal)}
                            </Title>
                        </div>
                    </div>
                    <Table
                        dataSource={itens}
                        columns={colunas}
                        pagination={false}
                        rowKey="id"
                        bordered
                        size="small"
                        style={{ backgroundColor: "#f0f2f5", marginBottom: 0 }}
                        onRow={(record) => ({
                            onClick: () => {
                                setSelectedItemStock(record.estoque_reposicao);
                            },
                            style: {
                                cursor: 'pointer',
                                backgroundColor: record.estoque_reposicao <= record.estoque_minimo ? '#fff1f0' : 'inherit'
                            }
                        })}
                    />
                    <Modal
                        title={
                            <div
                                style={{
                                    width: '100%',
                                    cursor: 'move',
                                }}
                                onMouseOver={() => {
                                    if (!isArrastavel) {
                                        setIsArrastavel(true);
                                    }
                                }}
                                onMouseOut={() => {
                                    if (isArrastavel) {
                                        setIsArrastavel(false);
                                    }
                                }}
                            >
                                Lista de Produtos
                            </div>
                        }
                        open={isModalVisivel}
                        onCancel={handleCancelar}
                        footer={null}
                        modalRender={(modal) => (
                            <Draggable disabled={!isArrastavel} bounds={bounds}>
                                <div ref={draggleRef}>{modal}</div>
                            </Draggable>
                        )}
                        width={700}
                        style={{ padding: 0 }}
                        bodyStyle={{ 
                            maxHeight: 'calc(100vh - 200px)', 
                            overflowY: 'auto',
                            padding: '12px'
                        }}
                    >
                        <Input.Search
                            placeholder="Pesquisar produtos"
                            style={{ 
                                marginBottom: 12, 
                                position: 'sticky',
                                top: 0,
                                zIndex: 1,
                                backgroundColor: '#fff'
                            }}
                            onChange={(e) => setTermoPesquisa(e.target.value)}
                            disabled={botoesDesabilitados}
                        />
                        {carregando ? (
                            <Typography.Text style={{ padding: "0px 8px" }}>
                                Carregando produtos...
                            </Typography.Text>
                        ) : produtosFiltrados.length === 0 ? (
                            <Typography.Text type="secondary" style={{ padding: "0px 8px" }}>
                                Nenhum produto encontrado.
                            </Typography.Text>
                        ) : (
                            <ListaDeProdutos 
                                produtos={produtosFiltrados} 
                                onSelecionarProduto={handleSelecionarProduto} 
                            />
                        )}
                    </Modal>
                    <Modal
                        title={caixaAberto ? "Fechar Caixa" : "Abrir Caixa"}
                        open={isModalAberturaFechoCaixa}
                        onCancel={handleCancelAberturaFechoCaixa}
                        footer={[
                            <Button key="cancel" onClick={handleCancelAberturaFechoCaixa}>
                                Cancelar
                            </Button>,
                            caixaAberto ? (
                                <Button key="submit" type="primary" onClick={handleFecharCaixa}>
                                    Fechar Caixa
                                </Button>
                            ) : (
                                <Button key="submit" type="primary" onClick={handleAbrirCaixa}>
                                    Abrir Caixa
                                </Button>
                            ),
                        ]}
                    >
                        {caixaAberto ? (
                            <Typography.Text>
                                O caixa está aberto. Deseja fechar o caixa?
                            </Typography.Text>
                        ) : (
                            <InputNumber
                                style={{ width: "100%", marginBottom: 12 }}
                                placeholder="Digite o saldo inicial"
                                value={saldoInicial}
                                onChange={(value) => setSaldoInicial(value || 0)}
                                defaultValue={0}
                            />
                        )}

                    </Modal>
                    <div style={{ 
                        marginTop: 'auto', 
                        padding: '8px', 
                        backgroundColor: '#e6f7ff', // Light blue background
                        borderTop: '1px solid #f0f0f0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <Text>
                            Estoque do item selecionado: <Tag color="blue">{selectedItemStock || 0} unidades</Tag>
                        </Text>
                        <Text strong>Total: {formatarMoeda(valorTotal)}</Text>
                    </div>
                </Content>
            </Layout>
            {/* Container oculto para a impressão do Invoice */}
            <div ref={invoiceRef} style={{ display: 'none' }}>
                <Invoice
                    items={itens}
                    userId={userId}
                    totalValue={valorTotal}
                    empresa={empresa}
                />
            </div>
            <CaixaHistoricoModal
                isVisible={historicoModalVisivel}
                onClose={() => setHistoricoModalVisivel(false)}
                historico={historicoCaixa}
            />
          
        </Layout>
    );
}