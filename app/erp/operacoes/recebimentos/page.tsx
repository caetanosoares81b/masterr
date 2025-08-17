/** @format */
"use client"; // Indica que este é um componente React que pode usar hooks
interface DecodedToken {
  isAdmin: any;
  nome: any;
  plano: any;
  empresa: any;
  id: number; // Identificador do usuário como número
  exp?: number; // Campo de expiração opcional
  permissions?: {
    recebimentos?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  // Adicione outros campos se necessário
}
interface Parcela {
  numero: number;
  data: string;
  valor: number;
  status: string;
}

interface Recebimento {
  numero: number;
  data: string;
  valorRecebido: string | number;
  metodoPagamento: string;
}

import { useEffect, useRef, useState } from "react";
import {
  Layout,
  Form,
  Input,
  Button,
  DatePicker,
  Select,
  Table,
  message,
  Modal,
  Tag,
  Drawer,
  notification,
  Dropdown,
  Menu,
  List,
  Typography,
  Space,
} from "antd";

import moment from "moment";
import { ColumnsType } from "antd/lib/table";
import ErpLayout from "@/components/admin/erpl4tout";
import {
  SearchOutlined,
  FilterOutlined,
  CheckOutlined,
  DownOutlined,
  PrinterFilled,
  FileTextOutlined,
  EyeOutlined,
} from "@ant-design/icons";

import { jwtDecode } from "jwt-decode";
import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";
import { Imprima } from "next/font/google";
import { Fatura, FaturaItem } from "../pagamentos/components/types";
import { PrintData } from "./components/Compentypes";

import { Empresa } from "@/components/types/companyType";
import menu from "antd/es/menu";
import { previewFormData } from "./components/print";
import { decode } from "jsonwebtoken";
import { m } from "framer-motion";
import { DecimalMzn } from "../vendas/components/mzn";
import { useLanguage } from "@/app/context/LanguageContext";
import PermissionValidator from "@/components/validator";

const { Content } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title, Text } = Typography;

const Recebimentos: React.FC = () => {
  const [filtros, setFiltros] = useState<Record<string, string>>({});
  const [faturas, setFaturas] = useState<Fatura[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedFatura, setSelectedFatura] = useState<Fatura>();
  const [itensFatura, setItensFatura] = useState<FaturaItem[]>([]);
  const [user, setUser] = useState<string | null>(null);
  const [valorPago, setValorPago] = useState<number>(0);
  const [pagamentoModalVisible, setPagamentoModalVisible] =
    useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [drawerVisible, setDrawerVisible] = useState<boolean>(false);
  const [filteredFaturas, setFilteredFaturas] = useState<Fatura[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [dataCompany, setDataCompany] = useState<Empresa>();
  const [form] = Form.useForm();
  const [itemToPrint, setItemToPrint] = useState<any>([]);
  const { language } = useLanguage();
  const [metodoPagamento, setMetodoPagamento] = useState<string | undefined>(
    undefined
  );

  const [compraId, setCompraId] = useState<any>();
  const [printer, setPrinter] = useState<boolean>(false);
  const [company, setCompany] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [documentType, setDocumentType] = useState<string | undefined>();
  const [pendentValue, setPendenValue] = useState<any>();
  const [pago, setPago] = useState<number>();
  const [logo, setLogo] = useState<string | null>(null);
  const METODOS_PAGAMENTO = [
    { value: "cartao", label: "Cartão" },
    { value: "cheque", label: "cheque" },
    { value: "dinheiro", label: "dinheiro" },
    { value: "outro", label: "outro" },
  ];

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined
  );

  const handleStatusFilter = (value: string | undefined) => {
    setStatusFilter(value);

    if (!value) {
      // If no status selected, show all faturas
      setFilteredFaturas(faturas);
      return;
    }

    const filtered = faturas.filter((fatura) => {
      if (!fatura) return false;

      const total =
        typeof fatura.total === "number"
          ? fatura.total
          : parseFloat(fatura.total || "0");
      const pago =
        Array.isArray(fatura.recebidos) && fatura.recebidos.length > 0
          ? fatura.recebidos.reduce(
              (acc: number, pagamento: any) =>
                acc + parseFloat(pagamento.valorRecebido || "0"),
              0
            )
          : 0;

      switch (value) {
        case "TOTAL":
          return pago === total && total > 0;
        case "PARCIAL":
          return pago > 0 && pago < total;
        case "PENDENTE":
          return pago === 0;
        default:
          return true;
      }
    });

    setFilteredFaturas(filtered);
  };

  // Decodificar o token JWT

  // Buscar faturas
  const fetchFaturas = async () => {
    console.log(`Iniciando fetchFaturas. Empresa ID: ${companyId}`);
    setLoading(true);

    try {
      const response = await fetch(`${URL_BASE}/vendas/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`, // Token no cabeçalho
        },
      });

      console.log("Resposta da API:", response);

      if (!response.ok) {
        console.error(
          `Erro na resposta da API: ${response.status} - ${response.statusText}`
        );
        throw new Error("Erro na rede");
      }

      const data = await response.json();

      if (data.salesWithItems) {
        // Filtrar apenas documentos do tipo "Factura"
        const filteredSales = data.salesWithItems.filter(
          (sale: any) => sale.document_type === "Factura"
        );

        if (filteredSales.length > 0) {
          const updatedFaturas = filteredSales.map((fatura: any) => {
            console.log("Dados da fatura:", fatura);

            const updatedFatura = {
              ...fatura,
              totalRecebido: fatura.recebidos?.reduce(
                (sum: number, receb: any) =>
                  sum + parseFloat(receb.valorRecebido || 0),
                0
              ),
              itemsCount: fatura.items?.length || 0,
            };

            atualizarStatus(updatedFatura); // Atualiza a propriedade 'sa', se necessário
            return updatedFatura;
          });

          setFaturas(updatedFaturas);
          setFilteredFaturas(updatedFaturas);
          console.log("Faturas carregadas:", updatedFaturas);
          message.success("Faturas carregadas!");
        } else {
          console.warn("Nenhuma fatura do tipo 'Factura' encontrada.");
          setFaturas([]);
          setFilteredFaturas([]);
        }
      } else {
        console.warn("Nenhuma fatura encontrada em data.salesWithItems.");
        setFaturas([]);
        setFilteredFaturas([]);
      }
    } catch (error) {
      console.error("Erro ao buscar faturas:", error);
    } finally {
      setLoading(false);
      console.log("Finalizando fetchFaturas.");
    }
  };

  useEffect(() => {
    fetchFaturas();
  }, [companyId]);

  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    const storedLogo = localStorage.getItem("logoImage");
    if (storedLogo) {
      setLogo(storedLogo);
      console.log(storedLogo);
    }
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin === false) {
          setUserId(decodedUser.id);
          setCompanyId(decodedUser.empresa.id);
          setDataCompany(decodedUser.empresa);
          setUser(decodedUser.nome);
          return;
        }
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          setPermissionCreate(true);
          setPermissionEdit(true);
          setPermissionView(true);
          setLogo(companyDataJson.logotipoUrl);
          setUserId(null);
          setCompanyId(companyDataJson.id);
          setDataCompany(companyDataJson);
          setUser("admin");

          return;
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);
  // Buscar itens da fatura
  const fetchItensFatura = async (faturaId: number) => {
    console.log(faturaId);
    try {
      const response = await fetch(`${URL_BASE}/ItensFatura/${faturaId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`, // Adiciona o token se necessário
        },
      });
      if (!response.ok) throw new Error("Erro na rede");
      const data = await response.json();

      setItensFatura(data);
    } catch (error) {
      message.error("Erro ao buscar itens.");
    }
  };

  // Função para imprimir

  // Filtrar faturas
  const handleSearch = (value: string) => {
    console.log("Valor pesquisado:", value); // Verificar o valor inserido
    console.log("Faturas disponíveis:", faturas); // Verificar os dados de faturas

    setSearchTerm(value);

    const filtered = faturas.filter((fatura) => {
      const codigoFornecedor = fatura.client_code?.toLowerCase() || "";
      const fornecedorNome = fatura.client_name.toLowerCase() || "";
      const doc = fatura.document_type.toLowerCase() || "";
      const docNumber = fatura.document_number.toLowerCase() || "";

      console.log("Código Fornecedor:", codigoFornecedor);
      console.log("Fornecedor Nome:", fornecedorNome);

      return (
        codigoFornecedor.includes(value.toLowerCase()) ||
        fornecedorNome.includes(value.toLowerCase()) ||
        doc.includes(value.toLocaleLowerCase) ||
        docNumber.includes(value.toLocaleLowerCase)
      );
    });

    console.log("Faturas filtradas:", filtered); // Verificar o resultado do filtro
    setFilteredFaturas(filtered);
  };

  // Aplicar filtros
  const onFinish = (values: any) => {
    const params: Record<string, string> = {};
    if (searchTerm) {
      params.searchTerm = searchTerm;
    }
    if (values.periodo) {
      params.dataInicial = moment(values.periodo[0]).format("YYYY-MM-DD");
      params.dataFinal = moment(values.periodo[1]).format("YYYY-MM-DD");
    }
    setFiltros(params);
    setDrawerVisible(false);
  };

  // Resetar filtros
  const onReset = () => {
    form.resetFields();
    setSearchTerm("");
    setFiltros({});
    setFilteredFaturas(faturas);
    setDrawerVisible(false);
  };

  // Selecionar fatura
  const onSelectFatura = (record: Fatura) => {
    const pago =
      Array.isArray(record.recebidos) && record.recebidos.length > 0
        ? record.recebidos.reduce(
            (acc: number, pagamento: any) =>
              acc + parseFloat(pagamento.valorRecebido),
            0
          )
        : 0;

    const total =
      typeof record.total === "string"
        ? parseFloat(record.total)
        : record.total || 0;

    const pendente = total - pago;

    console.log(selectedFatura?.Iva);

    setPago(pago);
    setPendenValue(pendente);
    console.log(record);
    setItemToPrint(record);
    setSelectedFatura(record);
    fetchItensFatura(record.id);
    setCompraId(record.id);
    setParcelasDrawerVisible(true); // Open the drawer
    return pago.toFixed(2).replace(".", ",");
  };

  console.log("pago", pago);
  console.log("pendente", pendentValue);

  // Abrir modal de pagamento
  const abrirPagamentoParcial = () => {
    if (!selectedFatura) return message.warning("Selecione uma fatura.");
    if (selectedFatura.statusPagamento === "TOTAL") {
      return message.warning("Fatura paga.");
    }
    setPagamentoModalVisible(true);
  };
  const ImprimaArtigo = () => {
    setPrinter(true);
  };

  const fetchNextCodigo = async (id: any) => {
    try {
      console.log("Buscando séries para userId:", userId);

      const res = await fetch(`${URL_BASE}/autocodeVen/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user")}`,
        },
      });

      if (res.ok) {
        const data = await res.json();

        // Define o próximo código no formulário
        form.setFieldsValue({ documentNumber: data.nextCode });

        console.log(`Próximo código: ${data.nextCode}`);
      } else {
        // Tratamento do erro com mensagem personalizada
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao buscar o próximo código.");
      }
    } catch (error: any) {
      console.error("Erro em códigos:", error);

      // Mostra a mensagem de erro para o usuário
      message.error(
        error.message || "Erro desconhecido ao carregar os códigos."
      );
    }
  };

  const imprimirFatura = async () => {
    if (!faturas || faturas.length === 0) {
      message.warning("Nenhuma fatura disponível para imprimir.");
      return;
    }

    const tabelaFaturas = faturas
      .map(
        (fatura) => `
        <tr>
            <td>${fatura.codigoFornecedor || "N/A"}</td>
            <td>${fatura.supplierName || "N/A"}</td>
            <td>${
              fatura.emissionDate
                ? moment(fatura.emissionDate).format("DD/MM/YYYY")
                : "N/A"
            }</td>
            <td>${
              fatura.dataVencimento
                ? moment(fatura.dataVencimento).format("DD/MM/YYYY")
                : "N/A"
            }</td>
            <td>${fatura.documentType || "N/A"}</td>
            <td>${fatura.documentNumber || "N/A"}</td>
            <td>${
              typeof fatura.total === "number"
                ? fatura.total.toFixed(2).replace(".", ",")
                : "0,00"
            }</td>
            <td>${
              typeof fatura.valorPago === "number"
                ? fatura.valorPago.toFixed(2).replace(".", ",")
                : "0,00"
            }</td>
            <td>${
              typeof fatura.pendente === "number"
                ? fatura.pendente.toFixed(2).replace(".", ",")
                : "0,00"
            }</td>
            <td>${fatura.statusPagamento || "N/A"}</td>
        </tr>
    `
      )
      .join("");

    const totalGeral = faturas
      .reduce((sum, f) => sum + (Number(f.total) || 0), 0)
      .toFixed(2)
      .replace(".", ",");
    const totalPago = faturas
      .reduce((sum, f) => sum + (Number(f.valorPago) || 0), 0)
      .toFixed(2)
      .replace(".", ",");
    const totalPendente = faturas
      .reduce((sum, f) => sum + (Number(f.pendente) || 0), 0)
      .toFixed(2)
      .replace(".", ",");

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="pt">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Relatório de Faturas</title>
                <style>
                    body {
                        font-family: 'Roboto', Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        background-color: #f4f5f7;
                        padding: 20px;
                    }
                    .container {
                        max-width: 1200px;
                        margin: 0 auto;
                        background: #fff;
                        border-radius: 8px;
                        padding: 20px;
                    }
                    .header {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        border-bottom: 2px solid #007bff;
                        padding-bottom: 10px;
                        margin-bottom: 20px;
                    }
                    .header img {
                        max-height: 60px;
                    }
                    .header-info {
                        text-align: right;
                    }
                    .header-info h1 {
                        font-size: 1.4rem;
                        margin: 0;
                        color: #0056b3;
                    }
                    .header-info p {
                        margin: 0;
                        font-size: 0.9rem;
                        color: #555;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 20px;
                        font-size: 0.95rem;
                    }
                    th, td {
                        text-align: left;
                        padding: 8px;
                        border: 1px solid #ddd;
                    }
                    th {
                        background-color: #f1f1f1;
                        color: #555;
                        font-weight: bold;
                    }
                    tr:nth-child(even) {
                        background-color: #f9f9f9;
                    }
                    tr:hover {
                        background-color: #eef2f7;
                    }
                    tfoot {
                        background-color: #f1f1f1;
                        font-weight: bold;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 20px;
                        font-size: 0.85rem;
                        color: #aaa;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <!-- Cabeçalho -->
                    <div class="header">
                        <img src="${
                          logo || ""
                        }" alt="Logotipo da ${
        company?.descricao || "Empresa"
      }" />
                        <div class="header-info">
                            <h1>${company?.descricao || "DevPrático"}</h1>
                            <p>${company?.cidade || "Cidade"}, ${
        company?.bairro || "Bairro"
      }</p>
                        </div>
                    </div>

                    <!-- Tabela -->
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nome</th>
                                <th>Emissão</th>
                                <th>Vencimento</th>
                                <th>Tipo</th>
                                <th>Nr Doc.</th>
                                <th>Total (MZN)</th>
                                <th>Pago (MZN)</th>
                                <th>Pendente (MZN)</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tabelaFaturas}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="6">Total Geral:</td>
                                <td>${DecimalMzn(totalPago)}</td>
                                <td>${DecimalMzn(totalPendente)}</td>
                                <td>${DecimalMzn(valorPago)}</td>
                                <td>-</td>
                            </tr>
                        </tfoot>
                    </table>

                    <!-- Rodapé -->
                    <div class="footer">
                        <p>Relatório gerado automaticamente por ${
                          company?.descricao || "DevPrático"
                        }</p>
                        <p>Data: ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                <script>
                    window.onload = () => {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `);
      printWindow.document.close();
      printWindow.focus();
    }
  };

  imprimirFatura;

  // Atualizar status da fatura
  const atualizarStatus = (fatura: Fatura) => {
    if (fatura.pendente === 0) {
      fatura.statusPagamento = "TOTAL";
    } else if (fatura.total > fatura.pendente && fatura.pendente > 0) {
      fatura.statusPagamento = "PARCIAL";
    } else {
      fatura.statusPagamento = "PENDENTE";
    }
  };

  const confirmarPagamentoParcial = async () => {
    if (
      !selectedFatura ||
      valorPago <= 0 ||
      valorPago > selectedFatura.pendente ||
      !metodoPagamento
    ) {
      return message.warning("Valor ou método inválido.");
    }
    if (valorPago > selectedFatura.total || valorPago > pendentValue) {
      return message.warning(
        "o valor inserido nao pode ser maior que a divida"
      );
    }
    try {
      const pagamentoId = selectedFatura.id;
      const response = await fetch(`${URL_BASE}/confirmarRecebimento`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },

        body: JSON.stringify({
          valorRecebido: valorPago,
          metodoPagamento: metodoPagamento,
          vendas_id: compraId,
          user_id: userId,
        }),
      });
      if (!response.ok) throw new Error("Erro na rede");
      const data = await response.json();
      const faturaAtualizada = { ...selectedFatura, ...data.fatura };
      atualizarStatus(faturaAtualizada);
      setSelectedFatura(faturaAtualizada);
      setFaturas((prevFaturas) =>
        prevFaturas.map((fatura) =>
          fatura.id === faturaAtualizada.id ? faturaAtualizada : fatura
        )
      );

      message.success("Pagamento confirmado!");
      fetchFaturas();
      setValorPago(0);
      setPagamentoModalVisible(false);
    } catch (error) {
      console.error("Erro ao confirmar pagamento:", error);
      message.error("Erro ao confirmar pagamento.");
    }
  };
  const columnsFaturas: ColumnsType<Fatura> = [
    {
      title: language === "pt" ? "Código" : "Code",
      dataIndex: "client_code",
      key: "client_code",
    },
    {
      title: language === "pt" ? "Nome" : "Name",
      dataIndex: "client_name",
      key: "client_name",
    },
    {
      title: language === "pt" ? "Emissão" : "Emission",
      dataIndex: "emission_date",
      key: "emission_date",
      render: (date: string) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: language === "pt" ? "Vencimento" : "Due Date",
      dataIndex: "data_vencimento",
      key: "data_vencimento",
      render: (date: string) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: language === "pt" ? "Tipo" : "Type",
      dataIndex: "document_type",
      key: "document_type",
    },
    {
      title: language === "pt" ? "Nr Doc." : "Doc Nr.",
      dataIndex: "document_number",
      key: "document_number",
    },
    {
      title: language === "pt" ? "Total (MZN)" : "Total (MZN)",
      dataIndex: "total",
      key: "total",
      render: (_, record) => {
        const total =
          typeof record.total === "string"
            ? parseFloat(record.total)
            : record.total || 0;
        const pago =
          Array.isArray(record.recebidos) && record.recebidos.length > 0
            ? record.recebidos.reduce(
                (acc: number, pagamento: any) =>
                  acc + parseFloat(pagamento.valorRecebido),
                0
              )
            : 0;
        const pendente = total - pago;
        return total.toFixed(2).replace(".", ",");
      },
    },
    {
      title: language === "pt" ? "Pago (MZN)" : "Paid (MZN)",
      key: "valor_recebido",
      render: (_, record) => {
        const pago =
          Array.isArray(record.recebidos) && record.recebidos.length > 0
            ? record.recebidos.reduce(
                (acc: number, pagamento: any) =>
                  acc + parseFloat(pagamento.valorRecebido),
                0
              )
            : 0;

        return pago.toFixed(2).replace(".", ",");
      },
    },
    {
      title: language === "pt" ? "Pendente (MZN)" : "Pending (MZN)",
      key: "pendente",
      render: (_, record) => {
        const total =
          typeof record.total === "string"
            ? parseFloat(record.total)
            : record.total || 0;
        const pago =
          Array.isArray(record.recebidos) && record.recebidos.length > 0
            ? record.recebidos.reduce(
                (acc: number, pagamento: any) =>
                  acc + parseFloat(pagamento.valorRecebido),
                0
              )
            : 0;
        const pendente = total - pago;
        return pendente > 0 ? pendente.toFixed(2).replace(".", ",") : "0,00";
      },
    },
    {
      title: language === "pt" ? "Status" : "Status",
      key: "status_pagamento",
      render: (_, record) => {
        const total =
          typeof record.total === "number"
            ? record.total
            : parseFloat(record.total || "0");
        const pago =
          Array.isArray(record.recebidos) && record.recebidos.length > 0
            ? record.recebidos.reduce(
                (acc: number, pagamento: any) =>
                  acc + parseFloat(pagamento.valorRecebido),
                0
              )
            : 0;

        let color = "red";
        let text = language === "pt" ? "Pendente" : "Pending";
        if (pago === total && total > 0) {
          color = "green";
          text = language === "pt" ? "Pago" : "Paid";
        } else if (pago > 0 && pago < total) {
          color = "orange";
          text = language === "pt" ? "Parcial" : "Partial";
        }

        return <Tag color={color}>{text}</Tag>;
      },
    },
  ];

  const columnsItens: ColumnsType<FaturaItem> = [
    {
      title: language === "pt" ? "Cód." : "Code",
      dataIndex: "code",
      key: "code",
    },
    {
      title: language === "pt" ? "Artigo" : "Article",
      dataIndex: "descricao",
      key: "artigoCode",
    },
    {
      title: language === "pt" ? "prec. unitario" : "unit. price",
      dataIndex: "unit_price",
      key: "unit_price",
    },
    {
      title: language === "pt" ? "Qtde" : "Qty",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: language === "pt" ? "Desc. (%)" : "Disc. (%)",
      dataIndex: "discount",
      key: "discount",
    },
    {
      title: language === "pt" ? "Total (MZN)" : "Total (MZN)",
      dataIndex: "total",
      key: "total",
      render: (valor: number | undefined) =>
        typeof valor === "number" ? valor.toFixed(2).replace(".", ",") : "0,00",
    },
  ];

  function handleCloseModal(): void {
    throw new Error("Function not implemented.");
  }

  const menu = (
    <Menu>
      <Menu.Item key="1" onClick={imprimirFatura}>
        {language === "pt" ? "Imprimir Tabela" : "Print Table"}
      </Menu.Item>
      <Menu.Item key="2">
        {language === "pt"
          ? "Imprimir Item Selecionado"
          : "Print Selected Item"}
      </Menu.Item>
    </Menu>
  );

  // Estados de permissão
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);

  // Ao montar, decodificar token e definir permissões
  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decoded = decode(token) as DecodedToken;
        if (decoded.permissions && decoded.permissions.recebimentos) {
          const { create, edit, view } = decoded.permissions.recebimentos;
          setPermissionCreate(!!create);
          setPermissionEdit(!!edit);
          setPermissionView(!!view);
        }
      } catch (error) {
        console.error("Erro ao decodificar token:", error);
      }
    }
  }, []);

  // Flags de botões
  let disableNew = true;
  let disableSave = true;
  let disableUpdate = true;
  let disableCancel = true;
  let disablePrint = true;

  // Se tiver somente create
  if (permissionCreate && !permissionEdit && !permissionView) {
    disableNew = false;
    disableSave = false;
    disablePrint = false;
  }
  // Se tiver somente edit
  if (!permissionCreate && permissionEdit && !permissionView) {
    disableUpdate = false;
    disablePrint = false;
  }
  // Se tiver somente view
  if (!permissionCreate && !permissionEdit && permissionView) {
    disablePrint = false;
  }
  // Se tiver create, edit e view
  if (permissionCreate && permissionEdit && permissionView) {
    disableNew = false;
    disableSave = false;
    disableUpdate = false;
    disableCancel = false;
    disablePrint = false;
  }

  // Primeiro, adicione um estado para controlar o filtro de número
  const [numeroFilter, setNumeroFilter] = useState<string>("");

  // Primeiro, adicione os estados necessários
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

  // Adicione a função para lidar com a seleção do recibo
  const handleReceiptSelect = (receipt: any) => {
    setSelectedReceipt(receipt);
    console.log("Fatura selecionada:", selectedFatura);
    console.log("Recibo selecionado:", receipt);

    // Aqui você pode implementar a lógica para mostrar os detalhes do recibo
    Modal.info({
      title: `Recibo Nº ${receipt.numero}`,
      width: 720,
      content: (
        <div>
          <Button
            type="primary"
            onClick={() =>
              previewFormData(itemToPrint, dataCompany, user, logo, receipt)
            }
            disabled={disablePrint}
            icon={<EyeOutlined />}
          >
            {language === "pt" ? "Detalhes" : "Details"}
          </Button>
          <h3>{language === "pt" ? "Detalhes da Fatura" : "Invoice Details"}</h3>
          <p>
            <strong>{language === "pt" ? "Nº Fatura:" : "Invoice No.:"}</strong>{" "}
            {selectedFatura?.document_number}
          </p>
          <p>
            <strong>{language === "pt" ? "Cliente:" : "Client:"}</strong>{" "}
            {selectedFatura?.client_name}
          </p>

          <h3>
            {language === "pt" ? "Detalhes do Pagamento" : "Payment Details"}
          </h3>
          <p>
            <strong>{language === "pt" ? "Recibo Nº:" : "Receipt No.:"}</strong>{" "}
            {receipt.numero}
          </p>
          <p>
            <strong>{language === "pt" ? "Data:" : "Date:"}</strong>{" "}
            {moment(receipt.data).format("DD/MM/YYYY")}
          </p>
          <p>
            <strong>{language === "pt" ? "Valor:" : "Amount:"}</strong>{" "}
            {DecimalMzn(receipt.valorRecebido)}
          </p>
          <p>
            <strong>{language === "pt" ? "Método:" : "Method:"}</strong>{" "}
            {receipt.metodoPagamento}
          </p>
        </div>
      ),
      okText: language === "pt" ? "Fechar" : "Close",
    });
  };

  const [parcelasDrawerVisible, setParcelasDrawerVisible] = useState(false);

  const ParcelasDrawer = () => (
    <Drawer
      title={
        language === "pt" ? "Parcelas de Pagamento" : "Payment Installments"
      }
      placement="right"
      width={520}
      onClose={() => setParcelasDrawerVisible(false)}
      visible={parcelasDrawerVisible}
    >
      {selectedFatura && (
        <Space direction="vertical" style={{ width: "100%" }} size="large">
          <div>
            <Title level={5}>
              {language === "pt" ? "Detalhes da Fatura" : "Invoice Details"}
            </Title>
            <Text>
              {language === "pt" ? "Número:" : "Number:"}{" "}
              {selectedFatura.document_number}
            </Text>
            <br />
            <Text>
              {language === "pt" ? "Cliente:" : "Client:"}{" "}
              {selectedFatura.client_name}
            </Text>
            <br />
            <Text>
              {language === "pt" ? "Total:" : "Total:"}{" "}
              {DecimalMzn(selectedFatura.total)}
            </Text>
          </div>

          <div>
            <Title level={5}>
              {language === "pt" ? "Pagamentos Realizados" : "Payments Made"}
            </Title>
            <List
              dataSource={selectedFatura.recebidos || []}
              renderItem={(recebido: Recebimento) => (
                <List.Item
                  key={recebido.numero}
                  actions={[
                    <Button
                      key="view"
                      type="link"
                      icon={<FileTextOutlined />}
                      onClick={() => handleReceiptSelect(recebido)}
                    >
                      {language === "pt" ? "Ver Recibo" : "View Receipt"}
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    title={`${
                      language === "pt" ? "Recibo Nº" : "Receipt No."
                    } ${recebido.numero}`}
                    description={
                      <Space direction="vertical">
                        <Text>
                          {language === "pt" ? "Data:" : "Date:"}{" "}
                          {moment(recebido.data).format("DD/MM/YYYY")}
                        </Text>
                        <Text>
                          {language === "pt" ? "Valor:" : "Amount:"}{" "}
                          {DecimalMzn(recebido.valorRecebido)}
                        </Text>
                        <Text>
                          {language === "pt" ? "Método:" : "Method:"}{" "}
                          {recebido.metodoPagamento}
                        </Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
              footer={
                <div style={{ textAlign: "right" }}>
                  <Text strong>
                    {language === "pt" ? "Total Pago:" : "Total Paid:"}{" "}
                    {DecimalMzn(pago)}
                  </Text>
                  <br />
                  <Text strong>
                    {language === "pt" ? "Pendente:" : "Pending:"}{" "}
                    {DecimalMzn(pendentValue)}
                  </Text>
                </div>
              }
            />
          </div>
        </Space>
      )}
    </Drawer>
  );

  return (
    <ErpLayout>
      <PermissionValidator
        permissions={{
          create: permissionCreate,
          edit: permissionEdit,
          view: permissionView,
        }}
      >
        {({
          disableNew,
          disableSave,
          disableUpdate,
          disableCancel,
          disablePrint,
        }) => (
          <Layout>
            <Content style={{ padding: "20px" }}>
              <h1>{language === "pt" ? "recebidos" : "Received"}</h1>
              <div style={{ marginBottom: "20px" }} className="flex gap-5">
                <div className=" flex">
                  <Button
                    type="primary"
                    onClick={abrirPagamentoParcial}
                    style={{ marginRight: "10px" }}
                    icon={<CheckOutlined />}
                    disabled={disableNew}
                  >
                    <div className=" hidden md:block">
                      {language === "pt"
                        ? "Conf. Pagamento"
                        : "Conf. Payment"}
                    </div>
                  </Button>

                  <Dropdown overlay={menu} trigger={["click"]}>
                    <Button type="primary" icon={<PrinterFilled />}>
                      <div className=" hidden md:block">
                        {language === "pt" ? "Imprimir" : "Print"}
                      </div>{" "}
                      <DownOutlined />
                    </Button>
                  </Dropdown>
                </div>

                <Form
                  form={form}
                  layout="inline"
                  style={{ marginBottom: "20px" }}
                >
                  <Form.Item>
                    <Input
                      placeholder={
                        language === "pt"
                          ? "Pesquisar Código ou Nome..."
                          : "Search Code or Name..."
                      }
                      value={searchTerm}
                      onChange={(e) => handleSearch(e.target.value)}
                      style={{ width: "300px" }}
                      prefix={<SearchOutlined />}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Select
                      placeholder={
                        language === "pt"
                          ? "Filtrar por status"
                          : "Filter by status"
                      }
                      style={{ width: "200px" }}
                      allowClear
                      onChange={handleStatusFilter}
                      value={statusFilter}
                    >
                      <Option value="TOTAL">
                        {language === "pt" ? "Pagos" : "Paid"}
                      </Option>
                      <Option value="PARCIAL">
                        {language === "pt" ? "Parcial" : "Partial"}
                      </Option>
                      <Option value="PENDENTE">
                        {language === "pt" ? "Pendentes" : "Pending"}
                      </Option>
                    </Select>
                  </Form.Item>
                </Form>
              </div>
              <Drawer
                title={language === "pt" ? "Filtros" : "Filters"}
                width={300}
                onClose={() => setDrawerVisible(false)}
                visible={drawerVisible}
                placement="right"
              >
                <Form form={form} layout="vertical" onFinish={onFinish}>
                  <Form.Item
                    name="periodo"
                    label={language === "pt" ? "Período" : "Period"}
                  >
                    <RangePicker format="DD/MM/YYYY" />
                  </Form.Item>
                  <Form.Item
                    name="statusPagamento"
                    label={language === "pt" ? "Status" : "Status"}
                  >
                    <Select
                      placeholder={language === "pt" ? "Status" : "Status"}
                      style={{ width: "100%" }}
                      allowClear
                    >
                      <Option value="TOTAL">
                        {language === "pt" ? "Pago" : "Paid"}
                      </Option>
                      <Option value="PARCIAL">
                        {language === "pt" ? "Parcial" : "Partial"}
                      </Option>
                      <Option value="PENDENTE">
                        {language === "pt" ? "Pendente" : "Pending"}
                      </Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" block>
                      {language === "pt" ? "Aplicar" : "Apply"}
                    </Button>
                    <Button
                      onClick={onReset}
                      block
                      style={{ marginTop: "10px" }}
                    >
                      {language === "pt" ? "Limpar" : "Clear"}
                    </Button>
                  </Form.Item>
                </Form>
              </Drawer>
              {/* Início da tabela completa */}
              <Table<Fatura>
                rowKey="id"
                columns={columnsFaturas}
                dataSource={filteredFaturas}
                loading={loading}
                scroll={{ x: "max-content" }}
                onRow={(record) => ({
                  onClick: () => onSelectFatura(record),
                })}
                rowClassName={(record) =>
                  selectedFatura && record.id === selectedFatura.id
                    ? "ant-table-row-selected"
                    : ""
                }
                pagination={{ pageSize: 10 }}
              />
              {selectedFatura && (
                <div
                  style={{
                    background: "#fff",
                    padding: "20px",
                    marginTop: "20px",
                  }}
                >
                  <h2>
                    {language === "pt"
                      ? "Detalhes da Fatura"
                      : "Invoice Details"}
                  </h2>
                  <div style={{ display: "flex", gap: "20px" }}>
                    <div
                      style={{
                        flex: 1,
                        padding: "10px",
                        border: "1px solid #f0f0f0",
                        borderRadius: "4px",
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          padding: "10px",
                          border: "1px solid #f0f0f0",
                          borderRadius: "4px",
                        }}
                      >
                        <h3>{language === "pt" ? "Documento" : "Document"}</h3>
                        <p>
                          <strong>{language === "pt" ? "Nr.:" : "Nr.:"}</strong>{" "}
                          {selectedFatura.document_number}
                        </p>
                        <p>
                          <strong>
                            {language === "pt" ? "Emissão:" : "Emission:"}
                          </strong>{" "}
                          {moment(selectedFatura.emissionDate).format(
                            "DD/MM/YYYY"
                          )}
                        </p>
                        <p>
                          <strong>
                            {language === "pt"
                              ? "Total da fatura:"
                              : "Total of the invoice:"}
                          </strong>{" "}
                          {selectedFatura.total} MZN
                        </p>
                      </div>{" "}
                    </div>
                    <div
                      style={{
                        flex: 1,
                        padding: "10px",
                        border: "1px solid #f0f0f0",
                        borderRadius: "4px",
                      }}
                    >
                      <h3>
                        {language === "pt"
                          ? "Serviços/Artigos"
                          : "Services/Articles"}
                      </h3>
                      <Table
                        dataSource={itensFatura}
                        pagination={false}
                        rowKey="id"
                        columns={columnsItens}
                      />
                    </div>
                    <div
                      style={{
                        flex: 1,
                        padding: "10px",
                        border: "1px solid #f0f0f0",
                        borderRadius: "4px",
                      }}
                    >
                      <h3>
                        {language === "pt"
                          ? "Parcelas de Pagamento"
                          : "Payment Installments"}
                      </h3>

                      {/* Adicione o input de filtro */}
                      <Input
                        placeholder={
                          language === "pt"
                            ? "Filtrar por número..."
                            : "Filter by number..."
                        }
                        style={{ marginBottom: 16 }}
                        value={numeroFilter}
                        onChange={(e) => setNumeroFilter(e.target.value)}
                      />

                      <Table
                        dataSource={
                          selectedFatura.recebidos
                            ?.map((recebido) => ({
                              ...recebido,
                              valorRecebido:
                                typeof recebido.valorRecebido === "string"
                                  ? parseFloat(recebido.valorRecebido)
                                  : recebido.valorRecebido,
                            }))
                            ?.filter((recebido) =>
                              numeroFilter
                                ? recebido.numero
                                    .toString()
                                    .includes(numeroFilter)
                                : true
                            ) || []
                        }
                        pagination={false}
                        rowKey="numero"
                        onRow={(record: Recebimento) => ({
                          onClick: () => handleReceiptSelect(record),
                          style: {
                            cursor: "pointer",
                            backgroundColor:
                              selectedReceipt?.numero === record.numero
                                ? "#e6f7ff"
                                : "transparent",
                          },
                        })}
                        scroll={{ x: "max-content" }}
                        columns={[
                          {
                            title: language === "pt" ? "Nº" : "No.",
                            dataIndex: "numero", // Alterado de 'id' para 'numero'
                            key: "numero",
                            width: 80,
                            sorter: (a, b) => a.numero - b.numero,
                          },
                          {
                            title: language === "pt" ? "Data" : "Date",
                            dataIndex: "data",
                            key: "data",
                            render: (date: string) =>
                              moment(date).format("DD/MM/YYYY"),
                          },
                          {
                            title:
                              language === "pt" ? "Valor (MZN)" : "Amount (MZN)",
                            dataIndex: "valorRecebido",
                            key: "valorRecebido",
                            render: (valor: number) => DecimalMzn(valor),
                          },
                          {
                            title: language === "pt" ? "Método" : "Method",
                            dataIndex: "metodoPagamento",
                            key: "metodoPagamento",
                            render: (metodo: string) => (
                              <Tag color="blue">
                                {metodo.charAt(0).toUpperCase() +
                                  metodo.slice(1)}
                              </Tag>
                            ),
                          },
                          {
                            title: language === "pt" ? "Recibo" : "Receipt",
                            key: "recibo",
                            width: 80,
                            render: (_, record) => (
                              <Button
                                type="text"
                                icon={<FileTextOutlined />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReceiptSelect(record);
                                }}
                                title={
                                  language === "pt"
                                    ? "Ver recibo"
                                    : "View receipt"
                                }
                              />
                            ),
                          },
                        ]}
                        summary={(pageData) => {
                          const total = pageData.reduce(
                            (acc, current) =>
                              acc + (Number(current.valorRecebido) || 0),
                            0
                          );
                          return (
                            <Table.Summary.Row>
                              <Table.Summary.Cell index={0} colSpan={2}>
                                <strong>
                                  {language === "pt" ? "Total" : "Total"}
                                </strong>
                              </Table.Summary.Cell>
                              <Table.Summary.Cell index={2}>
                                <strong>{DecimalMzn(total)}</strong>
                              </Table.Summary.Cell>
                              <Table.Summary.Cell index={3} />
                            </Table.Summary.Row>
                          );
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
              <Modal
                title={
                  language === "pt" ? "Pagamento Parcial" : "Partial Payment"
                }
                visible={pagamentoModalVisible}
                onCancel={() => setPagamentoModalVisible(false)}
                onOk={confirmarPagamentoParcial}
                okText={language === "pt" ? "Confirmar" : "Confirm"}
                cancelText={language === "pt" ? "Cancelar" : "Cancel"}
              >
                <Form layout="vertical">
                  <Form.Item
                    label={language === "pt" ? "Valor Pago (MZN)" : "Paid Value (MZN)"}
                    required
                  >
                    <Input
                      type="number"
                      value={valorPago}
                      onChange={(e) => setValorPago(parseFloat(e.target.value))}
                      min={0}
                      max={selectedFatura?.pendente}
                      step="0.01"
                      placeholder={
                        language === "pt"
                          ? "Insira o valor pago"
                          : "Enter the paid value"
                      }
                    />
                  </Form.Item>
                  {/* Seleção do método de pagamento */}
                  <Form.Item
                    label={
                      language === "pt"
                        ? "Método de Pagamento"
                        : "Payment Method"
                    }
                    required
                  >
                    <Select
                      placeholder={
                        language === "pt"
                          ? "Escolha o método de pagamento"
                          : "Choose the payment method"
                      }
                      onChange={(value) => setMetodoPagamento(value)}
                      allowClear
                    >
                      {METODOS_PAGAMENTO.map((metodo) => (
                        <Select.Option key={metodo.value} value={metodo.value}>
                          {metodo.label}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                  {selectedFatura &&
                  typeof selectedFatura.total === "number" &&
                  !isNaN(selectedFatura.total) ? (
                    <p>
                      <strong>{language === "pt" ? "Total:" : "Total:"}</strong>{" "}
                      {selectedFatura.total.toFixed(2).replace(".", ",")} MZN
                    </p>
                  ) : (
                    <p>
                      <strong>{language === "pt" ? "Total:" : "Total:"}</strong>{" "}
                      {language === "pt" ? "Não disponível" : "Not available"}
                    </p>
                  )}

                  {selectedFatura &&
                  typeof selectedFatura.pendente === "number" &&
                  !isNaN(selectedFatura.pendente) ? (
                    <p>
                      <strong>
                        {language === "pt" ? "Pendente:" : "Pending:"}
                      </strong>{" "}
                      {selectedFatura.pendente.toFixed(2).replace(".", ",")} MZN
                    </p>
                  ) : (
                    <p>
                      <strong>
                        {language === "pt" ? "Pendente:" : "Pending:"}
                      </strong>{" "}
                      {language === "pt" ? "Não disponível" : "Not available"}
                    </p>
                  )}
                </Form>
              </Modal>
            </Content>
            <ParcelasDrawer />
          </Layout>
        )}
      </PermissionValidator>
    </ErpLayout>
  );
};

export default Recebimentos;