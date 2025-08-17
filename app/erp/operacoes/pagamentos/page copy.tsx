/** @format */

"use client"; // Indica que este é um componente React que pode usar hooks

interface DecodedToken {
  id: number; // Identificador do usuário como número
  exp?: number; // Campo de expiração opcional
  // Adicione outros campos se necessário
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
} from "antd";
import moment from "moment";
import { ColumnsType } from "antd/lib/table";
import ErpLayout from "@/components/admin/erpl4tout";
import { SearchOutlined, FilterOutlined } from "@ant-design/icons";

import { jwtDecode } from "jwt-decode";

import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";
import { Imprima } from "next/font/google";
import { Fatura, FaturaItem} from "../pagamentos/components/types";


import { Empresa } from "@/components/types/companyType";
const { Content } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;

const Recebimentos: React.FC = () => {
  const [filtros, setFiltros] = useState<Record<string, string>>({});
  const [faturas, setFaturas] = useState<Fatura[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedFatura, setSelectedFatura] = useState<Fatura>();
  const [itensFatura, setItensFatura] = useState<FaturaItem[]>([]);
  const [valorPago, setValorPago] = useState<number>(0);
  const [pagamentoModalVisible, setPagamentoModalVisible] =
    useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [drawerVisible, setDrawerVisible] = useState<boolean>(false);
  const [filteredFaturas, setFilteredFaturas] = useState<Fatura[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [form] = Form.useForm();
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

  const METODOS_PAGAMENTO = [
    { value: "cartao", label: "Cartão" },
    { value: "cheque", label: "cheque" },
    { value: "dinheiro", label: "cheque" },
    { value: "outro", label: "outro" },
  ];

  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  // Decodificar o token JWT

  // Buscar faturas
  const fetchFaturas = async () => {
    console.log(`Iniciando fetchFaturas. Empresa ID: ${companyId}`);
    setLoading(true);

    try {
      const response = await fetch(`${URL_BASE}/getCompras/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Token no cabeçalho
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
        const updatedFaturas = data.salesWithItems.map((fatura: any) => {
          // Exibir informações detalhadas no console
          console.log("Dados da fatura:", fatura);

          // Atualizar status, processar items e recebidos, se necessário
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

        const sortedData = updatedFaturas.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'

   ;
        setFaturas(updatedFaturas);
        setFilteredFaturas(sortedData);
        console.log("Faturas carregadas:", updatedFaturas);
        message.success("Faturas carregadas!");
      } else {
        console.warn("Nenhuma fatura encontrada em data.salesWithItems.");
        setFaturas([]);
        setFilteredFaturas([]);
      }
    } catch (error) {
      console.error("Erro ao buscar faturas:", error);
      message.error("Erro ao buscar faturas.");
    } finally {
      setLoading(false);
      console.log("Finalizando fetchFaturas.");
    }
  };

  useEffect(() => {
    fetchFaturas();
    const token = localStorage.getItem("token");
    const companys = localStorage.getItem("companyData");
    if (companys) {
      const els = JSON.parse(companys);
      setCompany(els);
      setCompanyId(els.id);
    }

    if (token) {
      try {
        const decoded: DecodedToken = jwtDecode(token);
        setUserId(decoded.id);
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
        message.error("Token inválido. Por favor, faça login novamente.", 3);
        window.location.href = "/";
      }
    } else {
      message.warning("Usuário não autenticado. Por favor, faça login.", 3);
      window.location.href = "/";
    }
  }, [companyId]);

  // Buscar itens da fatura
  const fetchItensFatura = async (faturaId: number) => {
    console.log(faturaId);
    try {
      const response = await fetch(`${URL_BASE}/ItensFatura/${faturaId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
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

    console.log(selectedFatura?.Iva)

    setPago(pago);
    setPendenValue(pendente);
    console.log(record);
    setSelectedFatura(record);
    fetchItensFatura(record.id);
    setCompraId(record.id);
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
            Authorization: `Bearer ${localStorage.getItem("token")}`,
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
        message.error(error.message || "Erro desconhecido ao carregar os códigos.");
      }
    };
    
  const imprimirTabela = () => {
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
                          company?.logotipoUrl || ""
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
                                <td>${totalGeral}</td>
                                <td>${totalPago}</td>
                                <td>${totalPendente}</td>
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

  // Imprimir fatura selecionada
  const imprimirFaturaSelecionada = () => {
    if (!selectedFatura) {
      message.warning("Nenhuma fatura selecionada.");
      return;
    }

    const artigos = itensFatura
      .map(
        (artigo) => `
      <tr>
        <td>${artigo.codigo || "N/A"}</td>
        <td>${artigo.descricao}</td>
        <td>${artigo.quantity || 0}</td>
        <td>${artigo.purchaseValue?.toFixed(2).replace(".", ",") || "0,00"}</td>
        <td>${artigo.discount || "0%"}</td>
        <td>${artigo.total?.toFixed(2).replace(".", ",") || "0,00"}</td>
      </tr>
    `
      )
      .join("");

    const impostos = dados.impostos
      .map(
        (imposto) => `
      <tr>
        <td>${imposto.descricao}</td>
        <td>${imposto.valor.toFixed(2).replace(".", ",")} MZN</td>
      </tr>
    `
      )
      .join("");

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Documento de Compra</title>
  <style>
    /* Configurações gerais */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Arial', sans-serif;
      margin: 0;
      padding: 0;
      background: #f8f9fa;
      color: #333;
      display: flex;
      flex-direction: column;
      min-height: 297mm; /* Altura de uma página A4 */
    }

    .container {
      flex: 1;
      padding: 20mm;
      width: 210mm;
      margin: 0 auto;
      background: #fff;
      display: flex;
      flex-direction: column;
    }

    h1 {
      font-size: 24px;
      color: #1a4c8c;
      text-transform: uppercase;
      font-weight: bold;
      margin-bottom: 10px;
    }

    /* Cabeçalho */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .logo {
      width: 80px;
      height: 80px;
      background: #ddd;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: bold;
      color: #666;
      text-transform: uppercase;
    }

    /* Informações principais */
    .info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
      font-size: 14px;
    }

    .info .section {
      width: 30%;
    }

    .info .section h3 {
      font-size: 14px;
      color: #1a4c8c;
      margin-bottom: 5px;
      font-weight: bold;
    }

    .info .section p {
      margin: 5px 0;
    }

    /* Tabela */
    .table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }

    .table th {
      background: #f1f3f5;
      color: #333;
      text-align: left;
      padding: 10px;
      border-bottom: 2px solid #ddd;
      font-size: 14px;
      text-transform: uppercase;
    }

    .table td {
      padding: 10px;
      border-bottom: 1px solid #eee;
      font-size: 14px;
    }

    .table th:nth-child(1), .table td:nth-child(1) {
      text-align: center;
    }

    .table th:nth-child(4), .table td:nth-child(4),
    .table th:nth-child(5), .table td:nth-child(5) {
      text-align: right;
    }

    /* Totais */
    .totals {
      margin-top: 20px;
      text-align: right;
      font-size: 14px;
    }

    .totals p {
      margin: 5px 0;
    }

    .totals .total {
      font-size: 18px;
      font-weight: bold;
      color: #1a4c8c;
    }

    /* Assinatura */
    .signature {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 30px;
      font-size: 14px;
    }

    .signature .signed {
      font-size: 18px;
      font-family: 'Brush Script MT', cursive;
      color: #555;
    }

    /* Termos e Condições */
    .terms {
      margin-top: 20px;
      border-top: 1px solid #ddd;
      padding-top: 10px;
      font-size: 12px;
      color: #666;
    }

    .terms h4 {
      margin-bottom: 5px;
      font-size: 14px;
      color: #1a4c8c;
    }

    /* Rodapé */
    .footer {
      margin-top: auto; /* Garante que o rodapé fique na parte inferior */
      width: 100%;
      text-align: center;
      font-size: 12px;
      color: #666;
      padding: 10px 20px;
    }

    .footer .thanks {
      font-size: 20px;
      color: #1a4c8c;
      font-weight: bold;
      margin-top: 10px;
    }

    .footer .note {
      font-size: 12px;
      margin-top: 5px;
      color: #999;
      font-style: italic;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Cabeçalho -->
    <div class="header">
      <h1>Documento de Compra</h1>
      <div class="logo"><img src=${`${company?.logotipoUrl}`} alt=${
        `logotipo da ` + company?.descricao
      }/></div>
    </div>

    <!-- Informações -->
    <div class="info">
      <div class="section">
        <h3>Fornecedor</h3>
        <p>${selectedFatura.client_name}</p>
        <p>${selectedFatura.client_code}</p>
      </div>
      <div class="section">
        <h3>${``}</h3>
        <p>${company?.descricao}</p>
        <p>${company?.cidade}</p>
        <p>${company?.bairro}</p>
      </div>
      <div class="section">
        <h3>Detalhes</h3>
        <p><strong>Compra:</strong>${selectedFatura.document_number}</p>
        <p><strong>Data da Compra:</strong>${selectedFatura.emission_date}</p>
       
      </div>
    </div>

    <!-- Tabela -->
    <table class="table">
      <thead>
        <tr>
          <th>Qtd</th>
          <th>Descrição</th>
          <th>Preço Unitário</th>
          <th>desconto(%)</th>
          <th>Valor Total</th>
        </tr>
      </thead>
      <tbody>
        ${itensFatura
          .map(
            (itens: any) => `
          <tr>
            <td>${itens.quantity}</td>
            <td>${itens.descricao}</td>
            <td>MZN ${itens.unit_price}</td>
            <td>MZN ${itens.discount}</td>
            <td>
  MZN ${(
    itens.quantity * itens.unit_price -
    (itens.quantity * itens.unit_price * itens.discount) / 100
  ).toFixed(2)}
</td>

          </tr>`
          )
          .join("")}
      </tbody>
    </table>

     <div class="signature">
      <!-- Totais -->
    <div class="totals">
      <p><strong>Pendente:</strong>  ${
        pendentValue ? pendentValue : "0,00"
      } MZN</p>
     
     <p class="total">
  <strong>Pago:</strong> 
  ${
    pago
      ? pago
      : "0,00"
  }
  MZN
</p>

    </div>
     <!-- Totais -->
    <div class="totals">
      <p><strong>Subtotal:</strong>  ${
        selectedFatura ? selectedFatura.total-selectedFatura.ivaTotal : "0,00"
      } MZN</p>
      <p><strong>IVA:</strong>  ${
        selectedFatura?.ivaTotal
          ? selectedFatura.ivaTotal
          : "0,00"
      }  MZN</p>
     <p class="total">
  <strong>Total:</strong> 
  ${
    selectedFatura?.total
      ?selectedFatura.total
      : "0,00"
  }
  MZN
</p>

    </div>

    </div>
    <!-- Assinatura -->
    <div class="signature">
      <div class="signed">Comprador</div>
      <div class="signed">Fornecedor</div>
    </div>

    <!-- Termos e Condições -->
    <div class="terms">
      <h4>Termos e Condições</h4>
      <p>Todos os itens devem ser entregues na data estipulada. Atrasos estão sujeitos a penalidades.</p>
    </div>
  </div>

  <!-- Rodapé -->
  <div class="footer">
    <div class="thanks">Obrigado pela sua compra!</div>
    <div class="note">*Este documento confirma a aprovação do pedido.</div>
  </div>
</body>
</html>


      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  imprimirTabela;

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

  const dados = {
    documentType: "Fatura",
    documentNumber: "00123",
    emissionDate: "2024-11-16",
    supplierName: "Nome do Fornecedor",
    address: "Endereço do Fornecedor",
    nuit: "123456789",
    currency: "MZN",
    total: 1500,
    createdAt: "2024-11-16",
    valorPago: "1500",
    items: [
      {
        artigoCode: "ART001",
        description: "Produto 1",
        quantity: 10,
        purchaseValue: 50,
        lot: "Lote01",
        total: "500",
        discount: "10%",
      },
      {
        artigoCode: "ART002",
        description: "Produto 2",
        quantity: 20,
        purchaseValue: 50,
        lot: "Lote02",
        total: "1000",
        discount: "5%",
      },
    ],
    impostos: [
      { descricao: "IVA 17%", valor: 255 },
      { descricao: "Imposto Adicional", valor: 50 },
    ],
    banco: {
      nome: "Banco X",
      numeroConta: "123456789",
      iban: "AO06012345678900000000123",
      swift: "BANCA000",
    },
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

          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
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
      imprimirFaturaSelecionada();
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
      title: "Código",
      dataIndex: "client_code",
      key: "client_code",
    },
    {
      title: "Nome",
      dataIndex: "client_name",
      key: "client_name",
    },
    {
      title: "Emissão",
      dataIndex: "emission_date",
      key: "emission_date",
      render: (date: string) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: "Vencimento",
      dataIndex: "data_vencimento",
      key: "data_vencimento",
      render: (date: string) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: "Tipo",
      dataIndex: "document_type",
      key: "document_type",
    },
    {
      title: "Nr Doc.",
      dataIndex: "document_number",
      key: "document_number",
    },
    {
      title: "Total (MZN)",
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
      title: "Pago (MZN)",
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
      title: "Pendente (MZN)",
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
      title: "Status",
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
        let text = "Pendente";
        if (pago === total && total > 0) {
          color = "green";
          text = "Pago";
        } else if (pago > 0 && pago < total) {
          color = "orange";
          text = "Parcial";
        }

        return <Tag color={color}>{text}</Tag>;
      },
    },
  ];

  const columnsItens: ColumnsType<FaturaItem> = [
    {
      title: "Cód.",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "Artigo",
      dataIndex: "descricao",
      key: "artigoCode",
    },
    {
      title: "prec. unitario",
      dataIndex: "unit_price",
      key: "unit_price",
    },
    {
      title: "Qtde",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Desc. (%)",
      dataIndex: "discount",
      key: "discount",
    },
    {
      title: "Total (MZN)",
      dataIndex: "total",
      key: "total",
      render: (valor: number | undefined) =>
        typeof valor === "number" ? valor.toFixed(2).replace(".", ",") : "0,00",
    },
  ];

  function handleCloseModal(): void {
    throw new Error("Function not implemented.");
  }

  return (
    <ErpLayout>
      <Layout>
        <Content style={{ padding: "20px" }}>
          <h1>recebidos</h1>
          <div style={{ marginBottom: "20px" }} className="flex gap-5">
            <Button
              type="primary"
              onClick={abrirPagamentoParcial}
              style={{ marginRight: "10px" }}
            >
              imprimirFaturaSelecionada Conf. recebidos
            </Button>

            <Button
              type="primary"
              icon={<SearchOutlined />}
              onClick={imprimirTabela}
            >
              Imprimir Tabela
            </Button>
            {selectedFatura ? (
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={imprimirFaturaSelecionada}
              >
                Imprimir
              </Button>
            ) : null}

            <Form form={form} layout="inline" style={{ marginBottom: "20px" }}>
              <Form.Item>
                <Input
                  placeholder="Pesquisar Código ou Nome..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: "300px" }}
                  prefix={<SearchOutlined />}
                />
              </Form.Item>
            </Form>
          </div>
          <Drawer
            title="Filtros"
            width={300}
            onClose={() => setDrawerVisible(false)}
            visible={drawerVisible}
            placement="right"
          >
            <Form form={form} layout="vertical" onFinish={onFinish}>
              <Form.Item name="periodo" label="Período">
                <RangePicker format="DD/MM/YYYY" />
              </Form.Item>
              <Form.Item name="statusPagamento" label="Status">
                <Select
                  placeholder="Status"
                  style={{ width: "100%" }}
                  allowClear
                >
                  <Option value="TOTAL">Pago</Option>
                  <Option value="PARCIAL">Parcial</Option>
                  <Option value="PENDENTE">Pendente</Option>
                </Select>
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  Aplicar
                </Button>
                <Button onClick={onReset} block style={{ marginTop: "10px" }}>
                  Limpar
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
              style={{ background: "#fff", padding: "20px", marginTop: "20px" }}
            >
              <h2>Detalhes da Fatura</h2>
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
                    <h3>Documento</h3>
                    <p>
                      <strong>Nr.:</strong> {selectedFatura.document_number}
                    </p>
                    <p>
                      <strong>Emissão:</strong>{" "}
                      {moment(selectedFatura.emissionDate).format("DD/MM/YYYY")}
                    </p>
                    <p>
                      <strong>Total da fatura:</strong> {selectedFatura.total}{" "}
                      MZN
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
                  <h3>Serviços/Artigos</h3>
                  <Table
                    dataSource={itensFatura}
                    pagination={false}
                    rowKey="id"
                    columns={columnsItens}
                  />
                </div>
              </div>
            </div>
          )}
          <Modal
            title="Pagamento Parcial"
            visible={pagamentoModalVisible}
            onCancel={() => setPagamentoModalVisible(false)}
            onOk={confirmarPagamentoParcial}
            okText="Confirmar"
            cancelText="Cancelar"
          >
            <Form layout="vertical">
              <Form.Item label="Valor Pago (MZN)" required>
                <Input
                  type="number"
                  value={valorPago}
                  onChange={(e) => setValorPago(parseFloat(e.target.value))}
                  min={0}
                  max={selectedFatura?.pendente}
                  step="0.01"
                  placeholder="Insira o valor pago"
                />
              </Form.Item>
              {/* Seleção do método de pagamento */}
              <Form.Item label="Método de Pagamento" required>
                <Select
                  placeholder="Escolha o método de pagamento"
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
                  <strong>Total:</strong>{" "}
                  {selectedFatura.total.toFixed(2).replace(".", ",")} MZN
                </p>
              ) : (
                <p>
                  <strong>Total:</strong> Não disponível
                </p>
              )}

              {selectedFatura &&
              typeof selectedFatura.pendente === "number" &&
              !isNaN(selectedFatura.pendente) ? (
                <p>
                  <strong>Pendente:</strong>{" "}
                  {selectedFatura.pendente.toFixed(2).replace(".", ",")} MZN
                </p>
              ) : (
                <p>
                  <strong>Pendente:</strong> Não disponível
                </p>
              )}
            </Form>
          </Modal>
        </Content>
      </Layout>
    </ErpLayout>
  );
};

export default Recebimentos;
