/** @format */

"use client"; // Indica que este é um componente React que pode usar hooks

interface DecodedToken {
  isAdmin: boolean;
  plano: any;
  empresa: any;
  id: number; // Identificador do usuário como número
  exp?: number; // Campo de expiração opcional
  permissions?: {
    pagamentos?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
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
  Dropdown,
  Menu,
} from "antd";
import moment from "moment";
import { ColumnsType } from "antd/lib/table";
import ErpLayout from "@/components/admin/erpl4tout";
import {
  SearchOutlined,
  FilterOutlined,
  DownOutlined,
  SelectOutlined,
  PrinterFilled,
  CheckOutlined,
} from "@ant-design/icons";

import jwt, { decode } from "jsonwebtoken";

import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";

import { Fatura, FaturaItem, Pagamentos } from "../pagamentos/components/types";

import { Empresa } from "@/components/types/companyType";
import { previewFormData } from "./components/prints";
import { DecimalMzn } from "../vendas/components/mzn";
import PermissionValidator from "@/components/validator";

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
  const [companyId, setCompanyId] = useState();
  const [pagamento, setPagamentos] = useState<Pagamentos[]>();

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

  
  const[logo, setLogo] = useState<string | null>(null);
  useEffect(() => {
        const token = localStorage.getItem("user");
         const companyData = localStorage.getItem("companyData");
         const storedLogo = localStorage.getItem('logoImage');
         if (storedLogo) {
          setLogo(storedLogo);
          console.log(storedLogo);
         }
              if (token ) {
                try {
                  const decodedUser: DecodedToken = decode(token) as DecodedToken;
                  if (decodedUser.isAdmin===false) {
        
                    setUserId(decodedUser.id);
                    setCompany(decodedUser.empresa);
                setCompanyId(decodedUser.empresa.id);
                fetchFaturas(decodedUser.empresa.id);
                    return;
                  
                  }
                  if(companyData){
                    
                    const companyDataJson = JSON.parse(companyData);
                    setPermissionCreate(true);
          setPermissionEdit(true);
          setPermissionView(true);
                    setCompanyId(companyDataJson.id);
                    setLogo(companyDataJson.logotipoUrl);
                    setUserId(null);
                    setCompany(companyDataJson);
                    fetchFaturas(companyDataJson.id);
                console.log(companyDataJson)
                  
                    return;
                  }
                  
                } catch (error) {
                  console.error("Erro ao decodificar o token:", error);
                }
              }
          
          
            }, []);
 
  // Buscar faturas
  const fetchFaturas = async (id: any) => {
    console.log(id);
    setLoading(true);
  
    try {
      const response = await fetch(
        `${URL_BASE}/compraItemPagamento/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }
      );
  
      if (!response.ok) throw new Error("Erro na rede");
  
      const data = await response.json();
      console.log(data.purchasesWithPayments);
  
      // Filtra apenas documentos do tipo "Factura"
      const faturasToSet = data.purchasesWithPayments.filter(
        (fatura: Fatura) => fatura.documentType === "Factura"
      );
  
      if (faturasToSet.length > 0) {
        faturasToSet.forEach((fatura: Fatura) => atualizarStatus(fatura)); // Atualiza o status da fatura
        setFaturas(faturasToSet);
        setFilteredFaturas(faturasToSet);
        message.success("Faturas carregadas!");
      } else {
        console.warn("Nenhuma fatura encontrada.");
        setFaturas([]);
        setFilteredFaturas([]);
      }
    } catch (error) {
      console.error("Erro ao buscar faturas:", error);

    } finally {
      setLoading(false);
    }
  };
  
  // Buscar itens da fatura
  const fetchItensFatura = async (faturaId: number) => {
    try {
      const response = await fetch(`${URL_BASE}/comprasItems/${faturaId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro na rede");
      const data = await response.json();
      console.log(data);
      setItensFatura(data);
      console.log(data);
    } catch (error) {
      message.error("Erro ao buscar itens.");
    }
  };

  // Função para imprimir

  const handleSearch = (value: string) => {
    console.log("Valor pesquisado:", value); // Verificar o valor inserido
    console.log("Faturas disponíveis:", faturas); // Verificar os dados de faturas

    setSearchTerm(value);

    const filtered = faturas.filter((fatura) => {
      const codigoFornecedor = fatura.codigoFornecedor?.toLowerCase() || "";
      const fornecedorNome = fatura.fornecedor?.nome?.toLowerCase() || "";

      console.log("Código Fornecedor:", codigoFornecedor);
      console.log("Fornecedor Nome:", fornecedorNome);

      return (
        codigoFornecedor.includes(value.toLowerCase()) ||
        fornecedorNome.includes(value.toLowerCase())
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
    const total =
      typeof record.total === "string"
        ? parseFloat(record.total)
        : record.total || 0;

    const pago =
      Array.isArray(record.pagamentos) && record.pagamentos.length > 0
        ? record.pagamentos.reduce(
            (acc: number, pagamento: any) => acc + parseFloat(pagamento.valor),
            0
          )
        : 0;

    const pendente = total - pago;
   setSelectedFatura({ ...record, pendente });
    setCompraId(record.compraId);
    fetchItensFatura(record.compraId);
  };
  // Função para formatar o valor no estilo Moçambicano (ponto para milhar e vírgula para decimal)
  const formatMoeda = (value: number) => {
    // Converte o valor para número, caso ainda seja uma string
    const numValue = Number(value);

    // Verifica se o valor é um número válido
    if (isNaN(numValue)) return "0,00";

    // Arredonda o valor para 2 casas decimais
    const fixedValue = numValue.toFixed(2);

    // Substitui o ponto por vírgula para o separador decimal
    const [inteiro, decimal] = fixedValue.split(".");

    // Formata a parte inteira com ponto como separador de milhar
    const inteiroFormatado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    // Retorna o valor no formato esperado
    return `${inteiroFormatado},${decimal}`;
  };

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

  useEffect(() => {
   
  }, []);

  // Adicionar validação de valor pago
  // Adicionar validação de valor pago
const validatePayment = (valorPago: number, totalPendente?: number) => {
  if (totalPendente === undefined) return false;
  if (valorPago <= 0) return false;
  if (valorPago > totalPendente) return false;
  return true;
};

const confirmarPagamentoParcial = async () => {
  console.log("Valor pago:", valorPago);
  console.log("Fatura selecionada:", selectedFatura);
  console.log("Pendente:", selectedFatura?.pendente);

  if (!selectedFatura?.pendente || !validatePayment(valorPago, selectedFatura.pendente)) {
    message.error('Valor de pagamento inválido');
    return;
  }

  if (
    !selectedFatura ||
    valorPago <= 0 ||
    valorPago > selectedFatura.pendente ||
    !metodoPagamento
  ) {
    return message.warning("Valor ou método inválido.");
  }

  try {
    const pagamentoId = selectedFatura.id;
    const response = await fetch(`${URL_BASE}/pagamentos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
      },
      body: JSON.stringify({
        valorPago: valorPago,
        pagamentoMetodo: metodoPagamento,
        compraId: selectedFatura.compraId,
        pagamentoId,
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
    fetchFaturas(companyId);
    setValorPago(0);
    setPagamentoModalVisible(false);
  } catch (error) {
    console.error("Erro ao confirmar pagamento:", error);
    message.error("Erro ao confirmar pagamento.");
  }
};

  useEffect(() => {
    fetchFaturas(companyId);
  }, [userId]);

  const columnsFaturas: ColumnsType<Fatura> = [
    {
      title: "Código",
      dataIndex: "supplierCode",
      key: "supplierCode",
    },
    {
      title: "Nome",
      dataIndex: "supplierName",
      key: "supplierName",
    },
    {
      title: "Emissão",
      dataIndex: "emissionDate",
      key: "emissionDate",
      render: (date: string) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: "Vencimento",
      dataIndex: "dataVencimento",
      key: "dataVencimento",
      render: (date: string) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: "Tipo",
      dataIndex: "documentType",
      key: "documentType",
     
    },
    {
      title: "Nr Doc.",
      dataIndex: "documentNumber",
      key: "documentNumber",
    },
    {
      title: "Total (MZN)",
      dataIndex: "total",
      key: "total",
      render: (total: string | undefined) => {
        if (typeof total === "string") {
          const parsedTotal = parseFloat(total.replace(/[^\d.-]/g, ""));

          if (!isNaN(parsedTotal)) {
            return parsedTotal
              .toFixed(2)
              .replace(/\B(?=(\d{3})+(?!\d))/g, ".") // Milhares com ponto
              .replace(".", ","); // Decimal com vírgula
          }
        }

        return "0,00";
      },
    },
    {
      title: "Pago (MZN)",
      key: "pago",
      render: (_, record) => {
        if (!Array.isArray(record.pagamentos)) {
          console.warn("record.pagamentos não é um array:", record.pagamentos);
          return "0,00"; // Retornar 0 formatado se não for um array
        }

        const pago = record.pagamentos.reduce((acc: number, pagamento: any) => {
          const valor = parseFloat(pagamento.valor);

          return !isNaN(valor) ? acc + valor : acc;
        }, 0);

        return pago
          .toFixed(2) // Duas casas decimais
          .replace(/\B(?=(\d{3})+(?!\d))/g, ".") // Milhares com ponto
          .replace(".", ","); // Decimal com vírgula
      },
    },

    {
      title: "Pendente (MZN)",
      dataIndex: "pendente",
      key: "pendente",
      render: (_, record) => {
        const total =
          typeof record.total === "string"
            ? parseFloat(record.total)
            : record.total || 0;

        const pago =
          Array.isArray(record.pagamentos) && record.pagamentos.length > 0
            ? record.pagamentos.reduce(
                (acc: number, pagamento: any) =>
                  acc + parseFloat(pagamento.valor),
                0
              )
            : 0;
        const pendente = total - pago;
        return pendente > 0 ? pendente.toFixed(2).replace(".", ",") : "0,00";
      },
    },
    {
      title: "Status",
      dataIndex: "statusPagamento",
      key: "statusPagamento",
      render: (_, record) => {
        const total = record.total || 0;
        const pago =
          Array.isArray(record.pagamentos) && record.pagamentos.length > 0
            ? record.pagamentos.reduce(
                (acc: number, pagamento: any) =>
                  acc + parseFloat(pagamento.valor),
                0
              )
            : 0;

        let color = "red";
        let text = "Pendente";
        if (pago == total) {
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
      dataIndex: "artigoCode",
      key: "artigoCode",
    },
    {
      title: "Artigo",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Qtde",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Total (MZN)",
      dataIndex: "total",
      key: "total",
      render: (valor: number | undefined) =>
        typeof valor === "number" ? valor.toFixed(2).replace(".", ",") : "0,00",
    },
    {
      title: "Desc. (%)",
      dataIndex: "discount",
      key: "discount",
      render: (desconto: number | undefined) =>
        typeof desconto === "number" ? `${desconto}%` : "0%",
    },
  ];

  function handleCloseModal(): void {
    throw new Error("Function not implemented.");
  }

 /* const menu = (
    <Menu>
      <Menu.Item key="1" onClick={imprimirTabela}>
        Imprimir Tabela
      </Menu.Item>
      <Menu.Item key="2" onClick={imprimirFaturaSelecionada}>
        Imprimir Item Selecionado
      </Menu.Item>
    </Menu>
  );*/
  // Estados de permissão
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.permissions && decodedUser.permissions.pagamentos) {
          const { create, edit, view } = decodedUser.permissions.pagamentos;
          setPermissionCreate(!!create);
          setPermissionEdit(!!edit);
          setPermissionView(!!view);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token", error);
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

  return (
    <ErpLayout>
      <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
        {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
          <Layout>
            <Content style={{ padding: "15px" }}>
              <h1>Pagamentos</h1>
              <div style={{ marginBottom: "20px" }} className="flex flex-wrap">
                <div className=" flex">
                  <Button
                    type="primary"
                    onClick={abrirPagamentoParcial}
                    style={{ marginRight: "10px" }}
                    icon={<CheckOutlined />}
                    disabled={disableSave}
                  >
                    <div className=" hidden md:block">Conf. Pagamento</div>
                  </Button>

                  <Button type="primary" icon={<PrinterFilled />} onClick={()=>previewFormData(selectedFatura,company,itensFatura,logo)} disabled={disablePrint}>
                    <div className=" hidden md:block" >Imprimir</div> <DownOutlined />
                  </Button>
                </div>
                <div className=" flex justify-around mt-5 md:m-0">
                  <Form
                    form={form}
                    layout="inline"
                    style={{ marginBottom: "20px" }}
                  >
                    <Form.Item>
                      <Input
                        placeholder="Pesquisar Código ou Nome..."
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                        style={{ width: "155px" }}
                        prefix={<SearchOutlined />}
                      />
                    </Form.Item>
                    <Button
                      type="primary"
                      onClick={() => setDrawerVisible(true)}
                      style={{ marginLeft: "5px" }}
                    >
                      <FilterOutlined /> Filtros
                    </Button>
                  </Form>
                </div>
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
                          <strong>Nr.:</strong> {selectedFatura.documentNumber}
                        </p>
                        <p>
                          <strong>Emissão:</strong>{" "}
                          {moment(selectedFatura.emissionDate).format("DD/MM/YYYY")}
                        </p>
                        <p>
                          <strong>Status:</strong> {selectedFatura.statusPagamento}
                        </p>
                        <p>
                          <strong>Total:</strong> {DecimalMzn(selectedFatura.total)} MZN
                        </p>
                        <p>
                          <strong>Pendente:</strong>{" "}
                          {selectedFatura.pendente
                            ? selectedFatura.pendente.toFixed(2)
                            : "0,00"}{" "}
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
                        scroll={{ x: "max-content" }}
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
                  {selectedFatura && !isNaN(Number(selectedFatura.total)) ? (
                    <p>
                      <strong>Total:</strong>{" "}
                      {Number(selectedFatura.total).toFixed(2).replace(".", ",")}{" "}
                      MZN
                    </p>
                  ) : (
                    <p>
                      <strong>Total:</strong> Não disponível
                    </p>
                  )}

                  {selectedFatura && !isNaN(Number(selectedFatura.pendente)) ? (
                    <p>
                      <strong>Pendente:</strong>{" "}
                      {Number(selectedFatura.pendente).toFixed(2).replace(".", ",")} MZN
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
        )}
      </PermissionValidator>
    </ErpLayout>
  );
};

export default Recebimentos;
