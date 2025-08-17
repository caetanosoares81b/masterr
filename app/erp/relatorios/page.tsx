"use client";
import React, { useState, useEffect } from "react";
import { Spin, Typography, Card, Row, Col, Select, message, Table, DatePicker, Space, Empty, Button, Statistic } from "antd";
import { ReloadOutlined, PrinterOutlined } from '@ant-design/icons';

import { decode } from "jsonwebtoken";
import ErpLayout from "@/components/admin/erpl4tout";
import dayjs, { Dayjs, OpUnitType } from 'dayjs';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { Pie, Bar } from '@ant-design/plots';
dayjs.extend(quarterOfYear);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(quarterOfYear);
dayjs.extend(quarterOfYear);
//Removida a importacao
// import { NoUndefinedRangeValueType } from 'antd/es/date-picker/interface';

interface DecodedToken {
  isAdmin: boolean;
  plano: any;
  empresa: any
  id: string;
  empresa_id: string;
}
interface Empresa {
  id: number;
  user_id: number;
  codigo: string;
  descricao: string;
  nuit: string;
  capitalSocial: string;
  email: string;
  morada: string;
  provincia: string;
  cidade: string;
  bairro: string;
  numero: string;
  logotipoUrl: string;
}


const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface RelatorioFinanceiroData {
  totalCompras: number;
  totalVendas: number;
  totalDespesas: number;
  lucro: number;
}

interface DiarioItem {
   date: string;
  totalCompras: number;
  totalVendas: number;
  totalDespesas: number;
  lucro:number;
}

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

const RelatorioFinanceiro: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [relatorioData, setRelatorioData] = useState<RelatorioFinanceiroData | null>(null);
  const [company, setCompany] = useState<Empresa>();
  const[companyId, setCompanyId]=useState<any>()
  const [filterPeriod, setFilterPeriod] = useState<string>("all");
  const [diarioData, setDiarioData] = useState<DiarioItem[]>([]);
    const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [periodoValido, setPeriodoValido] = useState(true);
  const [paymentsPending, setPaymentsPending] = useState<any[]>([]);

  // Add new filter type definitions
const filterTypes = {
    ALL: 'all',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
    QUARTERLY: 'quarterly',
    SEMI_ANNUALLY: 'semi-annually',
    ANNUALLY: 'annually',
    CUSTOM: 'custom',
    LAST_7_DAYS: 'last_7_days',
    LAST_30_DAYS: 'last_30_days',
    THIS_MONTH: 'this_month',
    LAST_MONTH: 'last_month',
    THIS_YEAR: 'this_year',
} as const;

  // Adicione um estado separado para controlar se o filtro é customizado
const [isCustomFilter, setIsCustomFilter] = useState(false);

  // Initial load effect
  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    
    if (!token) {
        setLoading(false);
        return;
    }

    try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin === false) {
            setCompanyId(decodedUser.empresa_id);
            setCompany(decodedUser.empresa);
        } else{
            if (companyData) {
                const companyDataJson = JSON.parse(companyData);
                setCompanyId(companyDataJson.id);
                setCompany(companyDataJson);
            }
        }
    } catch (error) {
        console.error("Erro ao decodificar o token:", error);
    } finally {
        setLoading(false);
    }
}, []); // Run only once on mount

// Separate effect for fetching data
useEffect(() => {
    if (!companyId || isCustomFilter) return; // Evita chamadas redundantes quando o filtro é customizado

    fetchRelatorio(companyId, filterPeriod);
}, [companyId, filterPeriod, isCustomFilter]); // Add filterPeriod as dependency

useEffect(() => {
    if (companyId) {
        fetchRelatorio(companyId, filterPeriod);
        fetchPendingPayments(companyId); // Adicione esta linha
    }
}, [companyId, filterPeriod]);

// Update the fetchRelatorio function with enhanced date filtering
const fetchRelatorio = async (companyId: string, filter: string = filterTypes.ALL, startDate?: Dayjs | null, endDate?: Dayjs | null) => {
    if (!companyId) return;
    
    console.log("Iniciando fetchRelatorio:", { companyId, filter, startDate, endDate });
    setPeriodoValido(true);
    setLoading(true);

    try {
        let fetchStartDate: Dayjs | null = null;
        let fetchEndDate: Dayjs | null = dayjs();

        // Determina o intervalo de datas baseado no filtro
        if (startDate && endDate) {
            // Normaliza as datas para consistência na filtragem
            fetchStartDate = startDate.startOf('day');
            fetchEndDate = endDate.endOf('day');
            
            // Se não for filtro custom e a data final for maior que hoje, invalida o período
            if (filter !== filterTypes.CUSTOM && fetchEndDate.isAfter(dayjs().endOf('day'))) {
                setPeriodoValido(false);
                clearData();
                return;
            }
        } else {
            switch (filter) {
                case filterTypes.LAST_7_DAYS:
                    fetchStartDate = dayjs().subtract(7, 'days').startOf('day');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.LAST_30_DAYS:
                    fetchStartDate = dayjs().subtract(30, 'days').startOf('day');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.THIS_MONTH:
                    fetchStartDate = dayjs().startOf('month');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.LAST_MONTH:
                    fetchStartDate = dayjs().subtract(1, 'month').startOf('month');
                    fetchEndDate = dayjs().subtract(1, 'month').endOf('month');
                    break;
                case filterTypes.THIS_YEAR:
                    fetchStartDate = dayjs().startOf('year');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.WEEKLY:
                    fetchStartDate = dayjs().startOf('week');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.MONTHLY:
                    fetchStartDate = dayjs().startOf('month');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.QUARTERLY:
                    fetchStartDate = dayjs().startOf('quarter');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.SEMI_ANNUALLY:
                    fetchStartDate = dayjs().subtract(6, 'months').startOf('day');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.ANNUALLY:
                    fetchStartDate = dayjs().startOf('year');
                    fetchEndDate = dayjs().endOf('day');
                    break;
                case filterTypes.ALL:
                default:
                    // Para "all", não definimos fetchStartDate para pegar todos os dados
                    fetchEndDate = dayjs().endOf('day');
                    break;
            }
        }

        // Constrói a query string com os parâmetros de data
        const queryParams = new URLSearchParams();
        if (fetchStartDate) {
            queryParams.append('startDate', fetchStartDate.toISOString());
        }
        queryParams.append('endDate', fetchEndDate.toISOString());

        const queryString = `?${queryParams.toString()}`;
        console.log('Query string:', queryString); // Debug

        // Faz as requisições à API
        const [comprasResponse, vendasResponse, despesasResponse] = await Promise.all([
            fetch(`${URL_BASE}/compras/${companyId}${queryString}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("user")}` },
            }),
            fetch(`${URL_BASE}/vendas/${companyId}${queryString}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("user")}` },
            }),
            fetch(`${URL_BASE}/despesasporempresa/${companyId}${queryString}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("user")}` },
            }),
        ]);

        // Verifica as respostas
        if (!comprasResponse.ok || !vendasResponse.ok || !despesasResponse.ok) {
            throw new Error('Falha ao buscar dados');
        }

        const [comprasData, vendasData, despesasData] = await Promise.all([
            comprasResponse.json(),
            vendasResponse.json(),
            despesasResponse.json(),
        ]);
        console.log("Dados retornados:", { comprasData, vendasData, despesasData });

        // Após processar os dados, verifique se não há eventos
const processedData = processData(comprasData, vendasData, despesasData, fetchStartDate, fetchEndDate);
console.log("Dados processados:", processedData);

if (processedData.daily.length === 0) {
    // Atualiza os estados com valores zerados, mantendo os filtros selecionados
    setRelatorioData({ totalCompras: 0, totalVendas: 0, totalDespesas: 0, lucro: 0 });
    setDiarioData([]);
    updateChartData([]);
    return;
}

// Atualiza os estados com os dados filtrados
setRelatorioData(processedData.summary);
setDiarioData(processedData.daily);
updateChartData(processedData.daily);

    } catch (error) {
        console.error("Erro ao buscar dados:", error);
        clearData();
    
    } finally {
        setLoading(false);
    }
};

// Helper function to clear all data states
const clearData = () => {
    setRelatorioData(null);
    setDiarioData([]);
    setDataBar([]);
};

// Helper function to process all data
const processData = (comprasData: any, vendasData: any, despesasData: any, startDate?: Dayjs | null, endDate?: Dayjs | null) => {
    const dailyMap = new Map();

    // Process each data type with date filtering
    processCompras(comprasData, dailyMap, startDate, endDate);
    processVendas(vendasData, dailyMap, startDate, endDate);
    processDespesas(despesasData, dailyMap, startDate, endDate);

    // Convert daily map to sorted array
    const dailyData = Array.from(dailyMap.entries())
        .map(([date, values]: [string, any]) => ({
            date: dayjs(date).format('DD/MM/YYYY'),
            ...values,
            lucro: values.totalVendas - (values.totalCompras + values.totalDespesas)
        }))
        .sort((a, b) => dayjs(b.date, 'DD/MM/YYYY').valueOf() - dayjs(a.date, 'DD/MM/YYYY').valueOf());

    // Calculate summary
    const summary = calculateSummary(dailyData);

    return { daily: dailyData, summary };
};

// Helper function to update chart data
const updateChartData = (dailyData: DiarioItem[]) => {
    const chartData = dailyData
        .slice(0, 5) // Limita aos 5 primeiros dias
        .flatMap(item => [
            {
                type: 'Compras',
                date: item.date,
                value: Number(item.totalCompras) || 0, // Garante que o valor seja um número válido
            },
            {
                type: 'Vendas',
                date: item.date,
                value: Number(item.totalVendas) || 0, // Garante que o valor seja um número válido
            },
        ])
        .filter(item => !isNaN(item.value) && item.value > 0); // Remove valores inválidos ou zero

    setDataBar(chartData);
};

// Helper function to process daily data
const processarDadosDiarios = (comprasData: any[], vendasData: any, despesasData: any) => {
    const dailyMap = new Map();

    // Process purchases
    comprasData.forEach((compra: any) => {
        const date = dayjs(compra.emissionDate).format('YYYY-MM-DD');
        if (!dailyMap.has(date)) {
            dailyMap.set(date, { totalCompras: 0, totalVendas: 0, totalDespesas: 0 });
        }
        dailyMap.get(date).totalCompras += Number(compra.total || 0);
    });

    // Process sales
    vendasData.salesWithItems?.forEach((venda: any) => {
        const date = dayjs(venda.emission_date).format('YYYY-MM-DD');
        if (!dailyMap.has(date)) {
            dailyMap.set(date, { totalCompras: 0, totalVendas: 0, totalDespesas: 0 });
        }
        dailyMap.get(date).totalVendas += Number(venda.total || 0);
    });

    // Process expenses
    despesasData.despesas?.forEach((despesa: any) => {
        despesa.items.forEach((item: any) => {
            const date = dayjs(item.data).format('YYYY-MM-DD');
            if (!dailyMap.has(date)) {
                dailyMap.set(date, { totalCompras: 0, totalVendas: 0, totalDespesas: 0 });
            }
            dailyMap.get(date).totalDespesas += Number(item.valor || 0);
        });
    });

    // Convert to array and calculate profit
    return Array.from(dailyMap.entries())
        .map(([date, values]) => ({
            date: dayjs(date).format('DD/MM/YYYY'),
            ...values,
            lucro: values.totalVendas - (values.totalCompras + values.totalDespesas)
        }))
        .sort((a, b) => dayjs(b.date, 'DD/MM/YYYY').valueOf() - dayjs(a.date, 'DD/MM/YYYY').valueOf());
};

// Corrigir a função shouldIncludeDate
const shouldIncludeDate = (date: Dayjs, startDate?: Dayjs | null, endDate?: Dayjs | null): boolean => {
    if (!date.isValid()) return false; // Verifica se a data é válida
    if (startDate && date.isBefore(startDate.startOf('day'))) return false; // Fora do início do intervalo
    if (endDate && date.isAfter(endDate.endOf('day'))) return false; // Fora do fim do intervalo
    return true;
};

// Revisar a função processCompras
const processCompras = (comprasData: any[], dailyMap: Map<string, any>, startDate?: Dayjs | null, endDate?: Dayjs | null) => {
    const processedIds = new Set(); // Armazena os IDs já processados
    comprasData.forEach(compra => {
        if (processedIds.has(compra.id)) return; // Ignora registros duplicados
        processedIds.add(compra.id);

        const compraDate = dayjs(compra.emissionDate);
        if (shouldIncludeDate(compraDate, startDate, endDate)) { // Verifica se a data está no intervalo
            const date = compraDate.format('YYYY-MM-DD');
            if (!dailyMap.has(date)) {
                dailyMap.set(date, { totalCompras: 0, totalVendas: 0, totalDespesas: 0 });
            }
            const total = parseFloat(compra.total) || 0;
            dailyMap.get(date).totalCompras += total;
        }
    });
};

// Revisar a função processVendas
const processVendas = (vendasData: any, dailyMap: Map<string, any>, startDate?: Dayjs | null, endDate?: Dayjs | null) => {
    vendasData.salesWithItems?.forEach((venda: any) => {
        const vendaDate = dayjs(venda.emission_date);
        if (shouldIncludeDate(vendaDate, startDate, endDate)) { // Verifica se a data está no intervalo
            const date = vendaDate.format('YYYY-MM-DD');
            if (!dailyMap.has(date)) {
                dailyMap.set(date, { totalCompras: 0, totalVendas: 0, totalDespesas: 0 });
            }
            dailyMap.get(date).totalVendas += Number(venda.total || 0);
        }
    });
};

// Revisar a função processDespesas
const processDespesas = (despesasData: any, dailyMap: Map<string, any>, startDate?: Dayjs | null, endDate?: Dayjs | null) => {
    despesasData.despesas?.forEach((despesa: any) => {
        despesa.items.forEach((item: any) => {
            const despesaDate = dayjs(item.data);
            if (shouldIncludeDate(despesaDate, startDate, endDate)) { // Verifica se a data está no intervalo
                const date = despesaDate.format('YYYY-MM-DD');
                if (!dailyMap.has(date)) {
                    dailyMap.set(date, { totalCompras: 0, totalVendas: 0, totalDespesas: 0 });
                }
                dailyMap.get(date).totalDespesas += Number(item.valor || 0);
            }
        });
    });
};


const calculateSummary = (dailyData: DiarioItem[]) => {
    return dailyData.reduce((acc, item) => ({
        totalCompras: acc.totalCompras + item.totalCompras,
        totalVendas: acc.totalVendas + item.totalVendas,
        totalDespesas: acc.totalDespesas + item.totalDespesas,
        lucro: acc.lucro + item.lucro
    }), {
        totalCompras: 0,
        totalVendas: 0,
        totalDespesas: 0,
        lucro: 0
    });
};

const fetchPendingPayments = async (companyId: string) => {
    try {
        const response = await fetch(`${URL_BASE}/pagamentospendentes/${companyId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("user")}`
            }
        });

        if (!response.ok) {
            throw new Error('Falha ao buscar pagamentos pendentes');
        }

        const data = await response.json();
        setPaymentsPending(data);
    } catch (error) {
        console.error("Erro ao buscar pagamentos pendentes:", error);

    }
};

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-MZ', {
      style: 'currency',
      currency: 'MZN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };
  const handleFilterChange = (value: string) => {
    setIsCustomFilter(false); // Indica que o filtro não é customizado
    setDateRange([null, null]);
    setFilterPeriod(value);
    if (companyId) {
        fetchRelatorio(companyId, value);
    }
};

const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setDateRange(dates || [null, null]);
    if (dates && companyId) {
        setIsCustomFilter(true); // Indica que o filtro é customizado
        fetchRelatorio(companyId, "custom", dates[0], dates[1]);
    } else if (companyId) {
        setIsCustomFilter(false); // Volta para o filtro padrão
        setFilterPeriod("all");
        fetchRelatorio(companyId, "all");
    }
};

const handlePrint = () => {
    window.print();
};

const printStyles = `
 .print-header{
           
            display: none;
        }
    @media print {
        @page {
            size: landscape;
            margin: 1cm;
        }
        
        body * {
            visibility: hidden;
        }
        
        .print-section, .print-section * {
            visibility: visible;
        }
        
        .print-section {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
           
        }
        
        .no-print {
            display: none !important;
        }
        
        .ant-table {
            font-size: 10pt;
        }
        .print-header{
        display: block;
        .ant-card {
            border: 1px solid #ddd;
            margin-bottom: 10px;
        }
    }
`;

    const [dataBar, setDataBar] = useState<any[]>([]);
    // Modify the dataBar preparation to filter out invalid values and sort by amount
    const calculatedDataBar = [...diarioData]
        .sort((a, b) => (b.totalVendas + b.totalCompras) - (a.totalVendas + a.totalCompras))
        .slice(0, 5) // Get top 5 days
        .flatMap((item) => [
            {
                type: 'Compras',
                date: dayjs(item.date).format('DD/MM/YYYY'),
                value: Number(item.totalCompras) || 0
            },
            {
                type: 'Vendas',
                date: dayjs(item.date).format('DD/MM/YYYY'),
                value: Number(item.totalVendas) || 0
            }
        ])
        .filter(item => !isNaN(item.value));
    // Update the bar chart configuration
    const configBar = {
        data: dataBar,
        isGroup: true,
        xField: 'value',
        yField: 'date',
        seriesField: 'type',
        legend: {
            position: 'top-left',
        },
        label: {
            position: 'right',
            style: {
                fill: '#000000',
                fontSize: 12,
            },
            formatter: (datum: any) => {
                const value = Number(datum.value);
                return isNaN(value) ? '0' : formatCurrency(value); // Formata o valor ou exibe "0" se inválido
            },
        },
        marginRatio: 0.1,
        barStyle: {
            radius: [2, 2, 0, 0],
        },
        yAxis: {
            label: {
                autoRotate: false,
            },
        },
        color: ['#1890ff', '#2fc25b'], // Azul para Compras, Verde para Vendas
    };

useEffect(() => {
    const timeoutId = setTimeout(() => {
        if (loading) {
            setLoading(false);
            message.warning("O carregamento demorou mais que o esperado");
        }
    }, 30000); // 30 seconds timeout

    return () => clearTimeout(timeoutId);
}, [loading]);

  return (
      <ErpLayout>
        <style>{printStyles}</style>
        <div style={{ padding: 20 }}>
           

            {/* Add className="no-print" to the filter section */}
            <Space style={{ marginBottom: 20 }} className="no-print">
                <Select
                    value={filterPeriod}
                    style={{ width: 200 }}
                    onChange={handleFilterChange}
                    options={[
                        { value: filterTypes.ALL, label: "Todos os Registos" },
                        { value: filterTypes.LAST_7_DAYS, label: "Últimos 7 dias" },
                        { value: filterTypes.LAST_30_DAYS, label: "Últimos 30 dias" },
                        { value: filterTypes.THIS_MONTH, label: "Este Mês" },
                        { value: filterTypes.LAST_MONTH, label: "Mês Passado" },
                        { value: filterTypes.THIS_YEAR, label: "Este Ano" },
                        { value: filterTypes.WEEKLY, label: "Esta Semana" },
                        { value: filterTypes.MONTHLY, label: "Este Mês" },
                        { value: filterTypes.QUARTERLY, label: "Este Trimestre" },
                        { value: filterTypes.SEMI_ANNUALLY, label: "Último Semestre" },
                        { value: filterTypes.ANNUALLY, label: "Este Ano Fiscal" },
                    ]}
                />
                <RangePicker
                    value={dateRange}
                    onChange={handleDateRangeChange}
                    disabledDate={(current) => current && current > dayjs().endOf('day')}
                    style={{ width: 280 }}
                />
                <Button 
                    onClick={() => {
                        setFilterPeriod(filterTypes.ALL);
                        setDateRange([null, null]);
                        fetchRelatorio(companyId, filterTypes.ALL);
                    }}
                    icon={<ReloadOutlined />}
                >
                    Limpar Filtros
                </Button>
                <Button 
                    onClick={handlePrint}
                    icon={<PrinterOutlined />}
                    className="no-print"
                >
                    Imprimir
                </Button>
            </Space>

            {/* Add className="print-section" to the content section */}
            {loading ? (
  <div style={{ textAlign: "center" }} className="no-print">
    <Spin tip="Carregando dados..." />
  </div>
) : (
  <div className="print-section">
    {/* Cabeçalho da impressão */}
    <div className="print-header" style={{ marginBottom: 20, textAlign: 'center' }}>
      {company && (
        <>
          <h2>{company.descricao}</h2>
          <p>NUIT: {company.nuit}</p>
          <p>{company.morada}, {company.cidade}</p>
          <p>Data do relatório: {dayjs().format('DD/MM/YYYY HH:mm')}</p>
          <p>Período: {filterPeriod === 'custom' ? 
            `${dateRange[0]?.format('DD/MM/YYYY')} - ${dateRange[1]?.format('DD/MM/YYYY')}` : 
            filterPeriod}
          </p>
        </>
      )}
    </div>

    {/* Se não houver dados ou o período não for válido, exibe mensagem; caso contrário, renderiza o relatório */}
    {relatorioData && periodoValido ? (
  <>
    {/* Summary Cards */}
    <Row gutter={[16, 16]} className="summary-cards">
      <Col xs={24} sm={12} md={6}>
        <Card bordered={false} className="metric-card">
          <Statistic
            title="Total de Vendas"
            value={relatorioData.totalVendas}
            precision={2}
            prefix="MT"
            valueStyle={{ color: '#3f8600' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <Card bordered={false} className="metric-card">
          <Statistic
            title="Total de Compras"
            value={relatorioData.totalCompras}
            precision={2}
            prefix="MT"
            valueStyle={{ color: '#cf1322' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <Card bordered={false} className="metric-card">
          <Statistic
            title="Total de Despesas"
            value={relatorioData.totalDespesas}
            precision={2}
            prefix="MT"
            valueStyle={{ color: '#faad14' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <Card bordered={false} className="metric-card">
          <Statistic
            title="Lucro"
            value={relatorioData.lucro}
            precision={2}
            prefix="MT"
            valueStyle={{ color: relatorioData.lucro >= 0 ? '#3f8600' : '#cf1322' }}
          />
        </Card>
      </Col>
    </Row>

    {/* Charts Section */}
    <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
      <Col xs={24} lg={12}>
        <Card title="Comparativo de Vendas e Compras" bordered={false}>
          <Bar {...configBar} height={300} />
        </Card>
      </Col>
      <Col xs={24} lg={12}>
        <Card title="Distribuição de Gastos" bordered={false}>
          <Pie
            data={[
              { type: 'Vendas', value: relatorioData.totalVendas },
              { type: 'Compras', value: relatorioData.totalCompras },
              { type: 'Despesas', value: relatorioData.totalDespesas }
            ]}
            angleField="value"
            colorField="type"
            radius={0.8}
            label={{
              position: 'outside',
              content: ({ type, percent }: { type: string; percent: number }) => 
                `${type}: ${(percent * 100).toFixed(2)}%`,
              style: {
                fontSize: 12,
                textAlign: 'center',
              }
            }}
            height={300}
            tooltip={{
              formatter: (datum: { type: any; value: number; }) => ({
                name: datum.type,
                value: formatCurrency(datum.value)
              })
            }}
            legend={{
              position: 'bottom'
            }}
          />
        </Card>
      </Col>
    </Row>

    {/* Table Section */}
    {diarioData && diarioData.length > 0 ? (
      <Card title="Movimentos Diários" style={{ marginTop: '24px' }}>
        <Table
          dataSource={diarioData}
          columns={[
            { title: "Data", dataIndex: "date", key: "date" },
            {
              title: "Total de Compras",
              dataIndex: "totalCompras",
              key: "totalCompras",
              render: (value) => formatCurrency(value),
            },
            {
              title: "Total de Vendas",
              dataIndex: "totalVendas",
              key: "totalVendas",
              render: (value) => formatCurrency(value),
            },
            {
              title: "Total de Despesas",
              dataIndex: "totalDespesas",
              key: "totalDespesas",
              render: (value) => formatCurrency(value),
            },
            {
              title: "Lucro",
              dataIndex: "lucro",
              key: "lucro",
              render: (value) => (
                <Text style={{ color: value >= 0 ? '#3f8600' : '#cf1322' }}>
                  {formatCurrency(value)}
                </Text>
              ),
            },
          ]}
          pagination={{ pageSize: 5 }}
        />
      </Card>
    ) : (
      // Caso a tabela esteja vazia, pode exibir um Empty ou apenas nada
      <Empty description="Nenhum movimento diário para o período selecionado" style={{ margin: '48px 0' }}/>
    )}
    <Card title="Pagamentos Pendentes" style={{ marginTop: '24px' }}>
<Table
    dataSource={paymentsPending}
    columns={[
        {
            title: "Cliente",
            dataIndex: "client_name",
            key: "client_name"
        },
        {
            title: "Data de Vencimento",
            dataIndex: "next_payment_date",
            key: "next_payment_date",
            render: (date: string) => dayjs(date).format('DD/MM/YYYY')
        },
        {
            title: "Item",
            dataIndex: "item_description",
            key: "item_description"
        },
        {
            title: "Valor",
            dataIndex: "amount",
            key: "amount",
            render: (value: number) => formatCurrency(value)
        },
        {
            title: "Status",
            key: "status",
            render: (_: any, record: any) => {
                const diasRestantes = dayjs(record.next_payment_date).diff(dayjs(), 'days');
                let statusText = "";
                let color = "";

                if (diasRestantes < 0) {
                    statusText = "Atrasado";
                    color = "red";
                } else if (diasRestantes <= 7) {
                    statusText = `${diasRestantes} dias`;
                    color = "orange";
                } else {
                    statusText = `${diasRestantes} dias`;
                    color = "green";
                }

                return <Text style={{ color }}>{statusText}</Text>;
            }
        }
    ]}
    pagination={{ pageSize: 5 }}
/>
</Card>
  </>
) : (
  <Empty
    description="Nenhum dado disponível para o período selecionado"
    style={{ margin: '48px 0' }}
  />
)}
  </div>
)}
        </div>
    </ErpLayout>
  );
};

export default RelatorioFinanceiro;