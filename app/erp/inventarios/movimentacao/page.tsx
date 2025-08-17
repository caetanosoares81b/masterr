"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
    Button,
    Table,
    Form,
    Input,
    InputNumber,
    Select,
    Space,
    message,
    Spin,
    DatePicker,
} from "antd";
import { PlusOutlined, FileExcelOutlined, FilePdfOutlined, EditOutlined, DeleteFilled, PrinterOutlined } from "@ant-design/icons";
import { jsPDF } from "jspdf";
import { utils, writeFile } from "xlsx";
import InventarioLayout from "../page";
import { v4 as uuidv4 } from 'uuid';
import { jwtDecode } from "jwt-decode";
import { decode } from "jsonwebtoken";
import moment from "moment";

const { Option } = Select;

interface DecodedToken {
    isAdmin: any;
    plano: any;
    empresa_id:any;
    empresa: any;
    id: string;
}

interface Movimentacao {
    id: string;
    origemDestino: any;
    artigo?: string;
    quantidade?: number;
    tipo?: string;
    origem?: string;
    destino?: string;
    data?: any; // Altere para 'any', pois você está usando moment
    nomeArtigo?: string;
}

interface Company {
    descricao?: string;
    nuit?: string;
    email?: string;
    provincia?: string;
    bairro?: string;
    numero?:string;
}

type PartialMovimentacao = Partial<Movimentacao>;

const PaginaMovimentacao: React.FC = () => {
    const [formulario] = Form.useForm();
    const [carregando, setCarregando] = useState(false);
    const [artigos, setArtigos] = useState<any[]>([]);
    const [armazens, setArmazens] = useState([]);
    const [idEmpresa, setIdEmpresa] = useState<string | null>(null);
    const [idUsuario, setIdUsuario] = useState<string | null>(null);
    const [movimentos, setMovimentos] = useState<Movimentacao[]>([]);
    const [company, setCompany] = useState<Company | null>(null);
    const [nextNumber, setNextNumber] = useState<number | null>(null);
    const [value, setValue] = useState<number | undefined | null>(null);
    const [movimentoEditado, setMovimentoEditado] = useState<PartialMovimentacao | null>(null);

    // Estado para a data do DatePicker (inicializado com a data atual)
    const [dataAutomatica] = useState(moment());

    useEffect(() => {
        setMovimentoEditado((prev) => ({ ...prev, data: dataAutomatica }));

        if (movimentos.length > 0) {
            setMovimentos((prevMovimentos) => {
                const novosMovimentos = [...prevMovimentos];
                if(novosMovimentos[0]) {
                   novosMovimentos[0] = { ...novosMovimentos[0], data: dataAutomatica };
                }

                return novosMovimentos;
            });
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("user");
        const companyData = localStorage.getItem("companyData");
        if (token) {
            try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
                if (decodedUser.isAdmin ===false){
                    setIdUsuario(decodedUser.id);
                    setIdEmpresa(decodedUser.empresa_id);
                    fetchNextNumber();
                    setCompany(decodedUser.empresa);
                    return;
                }
                if (companyData) {
                    const companyDataJson = JSON.parse(companyData);
                    setIdUsuario(null);
                    setIdEmpresa(companyDataJson.id);
                    setCompany(companyDataJson);
                    fetchNextNumber();
                    return;
                }
            } catch (error) {
                console.error("Erro ao decodificar o token:", error);
            }
        }
    }, []);

    const buscarDados = useCallback(async () => {
        if (!idEmpresa) return;

        try {
            setCarregando(true);
            const respostaArmazens = await fetch(
                `${process.env.NEXT_PUBLIC_URL_BASE}/armazens/${idEmpresa}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                }
            );
            const dadosArmazens = await respostaArmazens.json();
            setArmazens(dadosArmazens);

            const respostaArtigos = await fetch(
                `${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${idEmpresa}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                }
            );
            const dadosArtigos = await respostaArtigos.json();
            setArtigos(dadosArtigos);
        } catch (err) {
            console.error("Erro ao buscar dados:", err);
            message.error("Erro ao carregar dados.");
        } finally {
            setCarregando(false);
        }
    }, [idEmpresa]);

    const adicionarMovimento = useCallback(() => {
        setMovimentos((prev) => [
            ...prev,
            {
                id: uuidv4(),
                artigo: "",
                quantidade: 0,
                tipo: "",
                origem: "",
                destino: "",
                data: moment(), // Use moment() para a data atual
                origemDestino: undefined,
            },
        ]);
    }, []);

    const removerMovimento = useCallback((id: string) => {
        setMovimentos((prev) => prev.filter(movimento => movimento.id !== id));
    }, []);

    const criarMovimentacao = useCallback(async () => {
        if (!idEmpresa) {
            message.error("Usuário ou empresa não encontrados.");
            return;
        }

        try {
            setCarregando(true);

            // Verifica se para movimentos do tipo "saida" a quantidade não excede o estoque_reposicao do artigo
            for (const movimento of movimentos) {
                if (movimento.tipo === "saida") {
                    const artigo = artigos.find((art: any) => art.id === movimento.artigo);
                    if (artigo && (movimento.quantidade ?? 0) > artigo.estoque_reposicao) {
                        message.error(`Estoque insuficiente para o artigo ${artigo.descricao}. Disponível: ${artigo.estoque_reposicao}.`);
                        setCarregando(false);
                        return;
                    }
                }
            }

            const dadosMovimentos = movimentos.map((movimento) => ({
                artigo: movimento.artigo,
                quantidade: movimento.quantidade,
                tipo: movimento.tipo,
                origem: movimento.origem,
                destino: movimento.destino,
                data: moment(movimento.data).toISOString(),
                idEmpresa: idEmpresa,
                idUsuario: idUsuario,
                numero: nextNumber,
            }));

            const resposta = await fetch(
                `${process.env.NEXT_PUBLIC_URL_BASE}/movimentacao`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                    body: JSON.stringify(dadosMovimentos),
                }
            );

            const dadosResposta = await resposta.json();

            if (resposta.ok) {
                message.success("Movimentos enviados com sucesso!");
                setMovimentos([]);
                setMovimentoEditado(null);
                fetchNextNumber();
            } else {
                message.error(dadosResposta.message || "Erro ao enviar os dados.");
            }
        } catch (err) {
            console.error("Erro ao enviar os dados:", err);
            message.error("Erro ao enviar os dados.");
        } finally {
            setCarregando(false);
        }
    }, [idEmpresa, idUsuario, movimentos, nextNumber, artigos]);

    const editarMovimentacao = useCallback(async () => {
        if (!movimentoEditado || !idEmpresa) {
            message.error("Nenhum movimento selecionado para editar ou empresa não encontrada.");
            return;
        }

        try {
            setCarregando(true);
            const { id, ...dadosMovimento } = movimentoEditado;

            const resposta = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/movimentacao/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
                body: JSON.stringify({ ...dadosMovimento, idEmpresa }),
            });

            const dadosResposta = await resposta.json();

            if (resposta.ok) {
                message.success("Movimento editado com sucesso!");
                setMovimentos([]);
                setMovimentoEditado(null);
                fetchNextNumber();
            } else {
                message.error(dadosResposta.message || "Erro ao editar o movimento.");
            }

        } catch (error) {
            console.error("Erro ao editar o movimento:", error);
            message.error("Erro ao editar o movimento.");
        } finally {
            setCarregando(false);
        }
    }, [idEmpresa, movimentoEditado]);

    const anularMovimentacao = useCallback(async () => {
        if (!movimentoEditado || !idEmpresa) {
            message.error("Nenhum movimento selecionado para anular ou empresa não encontrada.");
            return;
        }

        try {
            setCarregando(true);
            const { id, ...dadosMovimento } = movimentoEditado;

            const resposta = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/movimentacao/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
                body: JSON.stringify({ ...dadosMovimento, idEmpresa }),
            });

            const dadosResposta = await resposta.json();

            if (resposta.ok) {
                message.success("Movimento anulado com sucesso!");
                setMovimentos([]);
                setMovimentoEditado(null);
                fetchNextNumber();
            } else {
                message.error(dadosResposta.message || "Erro ao anular o movimento.");
            }

        } catch (error) {
            console.error("Erro ao anular o movimento:", error);
            message.error("Erro ao anular o movimento.");
        } finally {
            setCarregando(false);
        }
    }, [idEmpresa, movimentoEditado]);

    useEffect(() => {
        buscarDados();
        fetchNextNumber();
    }, [idEmpresa, buscarDados]);

    const fetchNextNumber = useCallback(async () => {
        try {
            if (!idEmpresa) {
                console.error('ID da empresa não encontrado');
                return;
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/autocodemovimentacao/${idEmpresa}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('user')}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao buscar próximo número');
            }

            const data = await response.json();
            setNextNumber(data.nextCode);
            formulario.setFieldsValue({ numero: data.nextCode });

        } catch (error) {
            console.error('Erro ao buscar próximo número:', error);
            message.error('Erro ao buscar próximo número');
        }
    }, [idEmpresa, formulario]);

    const handleValueChange = useCallback((newValue: number | null) => {
        if (newValue === null) return;
        setValue(newValue);
        setNextNumber(newValue);
    }, []);

    const handleFetchDataByNumber = useCallback(async (num: number | null | undefined) => {
        if (num === null || num === undefined || !idEmpresa) return;
        try {
            setCarregando(true);
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_URL_BASE}/movimentacaobynumber/${idEmpresa}/${num}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("user")}`,
                    },
                }
            );

            if (!response.ok) {
                message.error(`Erro ao buscar dados: ${response.statusText}`);
                formulario.resetFields();
                setMovimentos([]);
                setMovimentoEditado(null);
                return;
            }

            const data = await response.json();
            if (data && data.movimentacao) {
                const movimentoData = Array.isArray(data.movimentacao) ? data.movimentacao : [data.movimentacao];
                setMovimentos(movimentoData.map((mov: any) => ({
                    ...mov,
                    id: uuidv4(),
                    data: moment(mov.data), // Garante que a data seja um objeto moment
                })));
                setMovimentoEditado(data.movimentacao);
            } else {
                message.warning("Nenhum dado encontrado para este número.");
                setMovimentos([]);
                setMovimentoEditado(null);
            }

        } catch (error) {
            console.error("Erro ao buscar dados:", error);
            message.error("Erro ao buscar dados");
        } finally {
            setCarregando(false);
        }
    }, [idEmpresa, formulario]);

    useEffect(() => {
        handleFetchDataByNumber(value);
    }, [value, handleFetchDataByNumber]);

    const handleChangeData = useCallback((date: moment.Moment | null, index: number) => {
        if (!date) return;

        setMovimentos(prevMovimentos => {
            const novosMovimentos = [...prevMovimentos];
            novosMovimentos[index] = { ...novosMovimentos[index], data: date };
            return novosMovimentos;
        });

        setMovimentoEditado(prev => ({ ...prev, data: date }));
    }, []);

    const colunasTabelaCadastro = [
        {
            title: "Artigo",
            dataIndex: "artigo",
            render: (_: any, record: Movimentacao, index: number) => (
                <Select
                    placeholder="Selecione"
                    style={{ width: "100%" }}
                    value={record.artigo}
                    onChange={(valor, option) => {
                        const artigoSelecionado = artigos.find((art: any) => art.id === valor);
                        console.log("Dados do Artigo:", artigoSelecionado);
                        setMovimentos((prevMovimentos) => {
                            const novosMovimentos = [...prevMovimentos];
                            novosMovimentos[index].artigo = valor;
                            return novosMovimentos;
                        });
                        setMovimentoEditado((prev) => ({ ...prev, artigo: valor }));
                    }}
                    showSearch
                    filterOption={(input: any, option: any) =>
                        (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                    }
                >
                    {Array.isArray(artigos) &&
                        artigos.map((artigo: any) => (
                            <Option key={artigo.id} value={artigo.id} label={artigo.descricao}>
                                {artigo.descricao}
                            </Option>
                        ))}
                </Select>
            ),
        },
        {
            title: "Quantidade",
            dataIndex: "quantidade",
            render: (_: any, record: Movimentacao, index: number) => (
                <InputNumber
                    min={1}
                    value={record.quantidade}
                    onChange={(valor) => {
                        setMovimentos(prevMovimentos => {
                            const novosMovimentos = [...prevMovimentos];
                            novosMovimentos[index].quantidade = valor || 0;
                            return novosMovimentos;
                        });
                        setMovimentoEditado(prev => ({ ...prev, quantidade: valor || 0 }));
                    }}
                />
            ),
        },
        {
            title: "Tipo",
            dataIndex: "tipo",
            render: (_: any, record: Movimentacao, index: number) => (
                <Select
                    placeholder="Tipo"
                    style={{ width: "100%" }}
                    value={record.tipo}
                    onChange={(valor) => {
                        setMovimentos(prevMovimentos => {
                            const novosMovimentos = [...prevMovimentos];
                            novosMovimentos[index].tipo = valor;
                            return novosMovimentos;
                        });
                        setMovimentoEditado(prev => ({ ...prev, tipo: valor }));
                    }}
                >
                    <Option value="entrada">Entrada</Option>
                    <Option value="saida">Saída</Option>
                    <Option value="Transferencia">Transferencia</Option>
                </Select>
            ),
        },
        {
            title: "Destino",
            dataIndex: "origemDestino",
            render: (_: any, record: Movimentacao, index: number) => {
                const tipo = record.tipo;
                return tipo === "entrada" ? (
                    <Select
                        placeholder="Origem"
                        style={{ width: "100%" }}
                        value={record.origem}
                        onChange={(valor) => {
                            setMovimentos(prevMovimentos => {
                                const novosMovimentos = [...prevMovimentos];
                                novosMovimentos[index].origem = valor;
                                return novosMovimentos;
                            });
                            setMovimentoEditado(prev => ({ ...prev, origem: valor }));
                        }}
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                    >
                        {armazens.map((armazem: any) => (
                            <Option key={armazem.id} value={armazem.descricao} label={armazem.descricao}>
                                {armazem.descricao}
                            </Option>
                        ))}
                    </Select>
                ) : (
                    <Select
                        placeholder="Destino"
                        style={{ width: "100%" }}
                        value={record.destino}
                        onChange={(valor) => {
                            setMovimentos(prevMovimentos => {
                                const novosMovimentos = [...prevMovimentos];
                                novosMovimentos[index].destino = valor;
                                return novosMovimentos;
                            });
                            setMovimentoEditado(prev => ({ ...prev, destino: valor }));
                        }}
                        disabled={tipo === "saida" || tipo !== "Transferencia"} // Modified this line
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                    >
                        {armazens.map((armazem: any) => (
                            <Option key={armazem.id} value={armazem.descricao} label={armazem.descricao}>
                                {armazem.descricao}
                            </Option>
                        ))}
                    </Select>
                );
            },
        },
        {
            title: "Data",
            dataIndex: "data",
            render: (_: any, record: Movimentacao, index: number) => (
                <DatePicker
                    value={moment(record.data)}
                    onChange={(date) => handleChangeData(date, index)}
                    style={{ width: '100%' }}
                    disabled
                />
            ),
        },
        {
            title: "Ações",
            dataIndex: "acoes",
            render: (_: any, record: Movimentacao) => (
                <Space>
                    <Button danger onClick={anularMovimentacao}>
                        Anular
                    </Button>
                </Space>
            ),
        },
    ];

    const handleSubmit = useCallback(() => {
        if (movimentoEditado && movimentoEditado.id) {
            editarMovimentacao();
        } else {
            criarMovimentacao();
        }
    }, [criarMovimentacao, editarMovimentacao, movimentoEditado]);

    const exportToExcel = useCallback(() => {
        const wb = utils.book_new();
        const ws = utils.json_to_sheet(movimentos.map(mov => {
            return {
                Artigo: artigos.find(art => art.id === mov.artigo)?.descricao || mov.artigo,
                Quantidade: mov.quantidade,
                Tipo: mov.tipo,
                Origem: mov.origem,
                Destino: mov.destino,
                Data: mov.data ? moment(mov.data).format('YYYY-MM-DD') : '',

            };
        }));
        utils.book_append_sheet(wb, ws, "Movimentacoes");
        writeFile(wb, "movimentacoes.xlsx");
    }, [artigos, movimentos]);

    const exportToPdf = useCallback(() => {
        if (!company) {
            message.error("Dados da empresa não encontrados para gerar o PDF.");
            return;
        }

        const doc = new jsPDF("l", "mm", "a4");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);

        doc.text(`${company?.descricao}`, 14, 20);
        doc.text(`Nuit: ${company?.nuit}`, 14, 30);
        doc.text(`Email: ${company?.email}`, 14, 40);
        doc.text(`Província: ${company?.provincia} - ${company?.bairro}`, 14, 50);
        doc.text(`Número: ${company?.numero}`, 14, 60);

        doc.setDrawColor(0, 0, 0);
        doc.line(14, 65, 290, 65);

        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Relatório de Movimentações", 14, 75);

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text(`Data de geração: ${new Date().toLocaleDateString()}`, 14, 85);

        const headers = [
            "Artigo",
            "Quantidade",
            "Tipo",
            "Origem",
            "Destino",
            "Data",
        ];

        const rows = movimentos.map((mov) => [
            artigos.find(art => art.id === mov.artigo)?.descricao || mov.artigo,
            mov.quantidade,
            mov.tipo,
            mov.origem,
            mov.destino,
            mov.data ? moment(mov.data).format('DD/MM/YYYY') : ""
        ]);

        const startX = 14;
        const startY = 95;
        const colWidths = [70, 30, 30, 40, 40, 30];
        const rowHeight = 8;

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setFillColor(240, 240, 240);
        doc.rect(
            startX,
            startY,
            colWidths.reduce((a, b) => a + b),
            rowHeight,
            "F"
        );

        headers.forEach((header, index) => {
            const x = startX + colWidths.slice(0, index).reduce((a, b) => a + b, 0);
            doc.text(header, x + 2, startY + 6);
        });

        let currentY = startY + rowHeight;

        rows.forEach((row, rowIndex) => {
            const fillColor = rowIndex % 2 === 0 ? [255, 255, 255] : [245, 245, 245];
            doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);

            doc.rect(
                startX,
                currentY,
                colWidths.reduce((a, b) => a + b),
                rowHeight,
                "F"
            );

            row.forEach((cell, colIndex) => {
                const x =
                    startX + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text(String(cell), x + 2, currentY + 6);
            });

            currentY += rowHeight;

            if (currentY + rowHeight > doc.internal.pageSize.height - 30) {
                doc.addPage();
                currentY = 20;
            }
        });

        doc.setFillColor(0, 102, 204);
        doc.rect(
            0,
            doc.internal.pageSize.height - 20,
            doc.internal.pageSize.width,
            20,
            "F"
        );
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.text(
            `Relatório gerado automaticamente em ${new Date().toLocaleString()}`,
            14,
            doc.internal.pageSize.height - 10
        );

        doc.save("relatorio_movimentacoes_com_empresa.pdf");
    }, [artigos, movimentos, company]);

    // Adicione essa função no mesmo escopo do exportToPdf
    const printPdf = useCallback(() => {
        if (!company) {
            message.error("Dados da empresa não encontrados para gerar o PDF.");
            return;
        }

        const doc = new jsPDF("l", "mm", "a4");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);

        doc.text(`${company?.descricao}`, 14, 20);
        doc.text(`Nuit: ${company?.nuit}`, 14, 30);
        doc.text(`Email: ${company?.email}`, 14, 40);
        doc.text(`Província: ${company?.provincia} - ${company?.bairro}`, 14, 50);
        doc.text(`Número: ${company?.numero}`, 14, 60);

        doc.setDrawColor(0, 0, 0);
        doc.line(14, 65, 290, 65);

        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Relatório de Movimentações", 14, 75);

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text(`Data de geração: ${new Date().toLocaleDateString()}`, 14, 85);

        const headers = [
            "Artigo",
            "Quantidade",
            "Tipo",
            "Origem",
            "Destino",
            "Data",
        ];

        const rows = movimentos.map((mov) => [
            artigos.find(art => art.id === mov.artigo)?.descricao || mov.artigo,
            mov.quantidade,
            mov.tipo,
            mov.origem,
            mov.destino,
            mov.data ? moment(mov.data).format('DD/MM/YYYY') : ""
        ]);

        const startX = 14;
        const startY = 95;
        const colWidths = [70, 30, 30, 40, 40, 30];
        const rowHeight = 8;

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setFillColor(240, 240, 240);
        doc.rect(
            startX,
            startY,
            colWidths.reduce((a, b) => a + b),
            rowHeight,
            "F"
        );

        headers.forEach((header, index) => {
            const x = startX + colWidths.slice(0, index).reduce((a, b) => a + b, 0);
            doc.text(header, x + 2, startY + 6);
        });

        let currentY = startY + rowHeight;

        rows.forEach((row, rowIndex) => {
            const fillColor = rowIndex % 2 === 0 ? [255, 255, 255] : [245, 245, 245];
            doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);

            doc.rect(
                startX,
                currentY,
                colWidths.reduce((a, b) => a + b),
                rowHeight,
                "F"
            );

            row.forEach((cell, colIndex) => {
                const x = startX + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text(String(cell), x + 2, currentY + 6);
            });

            currentY += rowHeight;

            if (currentY + rowHeight > doc.internal.pageSize.height - 30) {
                doc.addPage();
                currentY = 20;
            }
        });

        doc.setFillColor(0, 102, 204);
        doc.rect(
            0,
            doc.internal.pageSize.height - 20,
            doc.internal.pageSize.width,
            20,
            "F"
        );
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.text(
            `Relatório gerado automaticamente em ${new Date().toLocaleString()}`,
            14,
            doc.internal.pageSize.height - 10
        );

        // Abre o PDF em uma nova aba, possibilitando a impressão pelo navegador
        doc.output("dataurlnewwindow");
    }, [artigos, movimentos, company]);

    return (
        <InventarioLayout>
            <Form
                onFinish={handleSubmit}
                layout="vertical"
                form={formulario}
            >
                <div style={{ padding: 20 }}>
                    <h1 className="py-5 font-bold text-gray-700">Gestão de Movimentação</h1>
                    {carregando ? (
                        <Spin tip="Carregando..." />
                    ) : (
                        <>
                            <Space style={{ marginBottom: 20 }}>
                                <div className="flex gap-5 flex-wrap">
                                    <Button onClick={() => { formulario.resetFields() }}>
                                        Novo
                                    </Button>

                                    <Button type="primary" htmlType="submit" style={{ marginLeft: 8 }}>
                                        Guardar
                                    </Button>
                                    <Button
                                        type="primary"
                                        icon={<EditOutlined />}
                                        style={{ marginLeft: 8 }}
                                        onClick={handleSubmit}
                                    >
                                        Editar
                                    </Button>
                                    <Button type="primary" danger style={{ marginLeft: 8 }} onClick={anularMovimentacao}>
                                        Anular
                                    </Button>

                                    <Button icon={<FileExcelOutlined />} onClick={exportToExcel}>
                                        Exportar
                                    </Button>
                                    <Button icon={<FilePdfOutlined />} onClick={exportToPdf}>
                                        Exportar PDF
                                    </Button>
                                    <Button icon={<PrinterOutlined />} onClick={printPdf} style={{ marginLeft: 8 }}>
                                        Imprimir PDF
                                    </Button>

                                    <Form.Item label="" name="numero">
                                        <InputNumber
                                            value={nextNumber}
                                            onChange={handleValueChange}
                                            min={0}
                                            controls={{ upIcon: null, downIcon: null }}
                                        />
                                    </Form.Item>

                                    {/* Add warehouse select */}
                                    <Form.Item label="" name="armazemOrigem">
                                        <Select
                                            placeholder="Selecione o Armazém de Origem"
                                            style={{ width: 250 }}
                                            showSearch
                                            filterOption={(input, option) =>
                                                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                            }
                                        >
                                            {Array.isArray(armazens) && armazens.map((armazem: any) => (
                                                <Option 
                                                    key={armazem.id} 
                                                    value={armazem.id}
                                                    label={`${armazem.codigo} - ${armazem.descricao}`}
                                                >
                                                    {armazem.codigo} - {armazem.descricao}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                </div>
                            </Space>

                            <div className="flex flex-col gap-5">
                                <Button
                                    type="dashed"
                                    onClick={adicionarMovimento}
                                    icon={<PlusOutlined />}
                                    style={{ width: 200 }}
                                >
                                    Adicionar Movimento
                                </Button>

                                <Table
                                    dataSource={movimentos}
                                    columns={colunasTabelaCadastro}
                                    rowKey={(record) => record.id}
                                    pagination={false}
                                    bordered
                                    scroll={{ x: "scroll" }}
                                />
                            </div>
                        </>
                    )}
                </div>
            </Form>
        </InventarioLayout>
    );
};

export default PaginaMovimentacao;