"use client";
import {
    Card,
    Row,
    Col,
    Typography,
    Statistic,
    List,
    Avatar,
    Divider,
    Table,
    Spin,
    message,
} from "antd";
import { useEffect, useState } from "react";
import {
    ShoppingCartOutlined,
    UserOutlined,
    DatabaseOutlined,
    FileTextOutlined,
    BarChartOutlined,
    LineChartOutlined,
    GlobalOutlined,
    MoneyCollectFilled,
} from "@ant-design/icons";
import ErpLayout from "@/components/admin/erpl4tout";
import { decode, JwtPayload } from "jsonwebtoken";
import { jwtDecode } from "jwt-decode";
import { useLanguage } from "@/app/context/LanguageContext";

const { Title, Paragraph } = Typography;

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE || "";

interface StatisticsData {
    recentPurchases: any[];
    loggedUsers: number;
    totalStockItems: number;
    recentArticles: any[];
    totalSales: number;
    regions: { region: string; sales: number }[];
   stockReposition: {data: {totalReposition: number} };
    recentWeekPurchases: any[];
    purchaseCount: number;
    articleCount: number;
    totalSalesWithIva: number;
    numeroDespesas: number;
}
type PaymentData = {
    emission_date: string | null;
    client_email: string;
    client_name: string;
    client_payment_type: string;
    next_payment_date: string | null;
    item_description: string;
};
interface DecodedToken extends JwtPayload {
    plano?: any;
  empresa_id?: number;
    empresa?: any;
  id?: number;
  perfil?: string;
  email?: string;
  exp?: number;
  nome?: string;
  posicao?: string;
  empresas?: string; // String JSON, ex: '["Empresa A", "Empresa C"]'
}

const HomePage = () => {
    const [stats, setStats] = useState<StatisticsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [companyId, setCompanyId] = useState<number | null>(null);
       const [printData, setPrintData] = useState<any>();
    const [recentPurchases, setRecentPurchases] = useState<any[]>([]);
    const [loggedUsers, setLoggedUsers] = useState<number>(0);
    const [stockReposition, setStockReposition] = useState<any | null>(null);
    const [recentArticles, setRecentArticles] = useState<any[]>([]);
    const [purchaseCount, setPurchaseCount] = useState<any>();
     const [articleCount, setArticleCount] = useState<any>();
      const [totalSalesWithIva, setTotalSalesWithIva] = useState<any>();
      const [regions, setRegions] = useState<any[]>([]);
     const [payments, setPayments] = useState<PaymentData[]>([]);
      const [user, setUser] = useState<string | null>(null);
       const [userId, setUserId] = useState<number | null>(null);
    const { language } = useLanguage();
    const [hasErpDashboardView, setHasErpDashboardView] = useState<boolean>(true);


console.log(recentPurchases);
console.log(stockReposition)

useEffect(() => {
  const token = localStorage.getItem("user");
  if (token) {
    try {
      const decodedUser = jwtDecode<DecodedToken>(token);

      // Se 'erp_dashboard.view' for exatamente false, ocultamos o painel
      if (decodedUser?.permissions?.erp_dashboard?.view === false) {
        setHasErpDashboardView(false);
      } else {
        setHasErpDashboardView(true);
      }
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
    }
  }
}, []);

  const fetchEndpoint = async (url: string, setState: Function, key: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}${url}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("user") || ""}` },
      });

        if (!response.ok) {
            throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
      const data = await response.json();
      console.log(`Dados do endpoint ${key}:`, data);
      setState(data);
    } catch (error) {
      console.error(`Erro ao carregar ${key}:`, error);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  console.log(payments)
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem("user");
                const companyData = localStorage.getItem("companyData");

                if (!token && !companyData) {
                    setLoading(false);
                    return;
                }

                if (token) {
                    const decodedUser = jwtDecode<DecodedToken>(token);
                    const companyId = decodedUser?.empresa?.id || JSON.parse(companyData || '{}').id;

                    if (companyId) {
                        await Promise.all([
                            fetchEndpoint(`/compras/ultimasemana/${companyId}`, setRecentPurchases, "recentPurchases"),
                            fetchEndpoint(`/estoquereposicao/${companyId}`, setStockReposition, "stockReposition"),
                            fetchEndpoint(`/artigos/recentes/${companyId}`, setRecentArticles, "recentArticles"),
                            fetchEndpoint(`/compras/contagem/${companyId}`, setPurchaseCount, "purchaseCount"),
                            fetchEndpoint(`/artigos/contar/${companyId}`, setArticleCount, "articleCount"),
                            fetchEndpoint(`/vendas/total/iva/${companyId}`, setTotalSalesWithIva, "totalSalesWithIva"),
                            fetchEndpoint(`/sales/regions`, setRegions, "regions")
                        ]);
                    }
                }
            } catch (error) {
                console.error("Erro ao carregar dados:", error);
                message.error("Erro ao carregar dados. Por favor, tente novamente.");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []); // Empty dependency array since we want this to run once on mount
    const calcularDiferencaDias = (dataVencimento: string | null) => {
        if (!dataVencimento) return 0;
        const hoje = new Date();
        const vencimento = new Date(dataVencimento);
        const diffTime = vencimento.getTime() - hoje.getTime();
        return Math.ceil(diffTime / (1000 * 3600 * 24)); // Diferença em dias
    };
    const renderPayments = (): JSX.Element => {
        const formatDate = (date: string | null): string => {
            if (!date) return "";
            const formattedDate = new Date(date);
            return formattedDate.toLocaleDateString(language === "pt" ? "pt-BR" : "en-US");
        };

        const calcularDiferencaDias = (data: string): number => {
            const today = new Date();
            const nextDate = new Date(data);
            const diffTime = nextDate.getTime() - today.getTime();
            return Math.floor(diffTime / (1000 * 3600 * 24));
        };

        const rowClassName = (record: PaymentData): string => {
            if (!record.next_payment_date) return "";

            const diasRestantes = calcularDiferencaDias(record.next_payment_date);

            if (diasRestantes < 0) return "expired";

            if (diasRestantes <= 7) return "less-than-week";

            return "more-than-week";
        };

         const columns = [
            { title: language === "pt" ? "Cliente" : "Client", dataIndex: "client_name", key: "client_name" },
            {
                title: language === "pt" ? "Vencimento" : "Due Date",
                dataIndex: "next_payment_date",
                key: "next_payment_date",
                render: (text: string) => formatDate(text),
            },
            { title: language === "pt" ? "Item" : "Item", dataIndex: "item_description", key: "item_description" },
            {
                title: language === "pt" ? "Status" : "Status",
                key: "status",
                render: (_: any, record: PaymentData) => {
                    if (!record.next_payment_date) {
                        return <span>{language === "pt" ? "Data não disponível" : "Date not available"}</span>;
                    }

                    const diasRestantes = calcularDiferencaDias(record.next_payment_date);
                    let statusText = "";
                    let color = "";

                    if (diasRestantes < 0) {
                        statusText = language === "pt" ? "Expirou" : "Expired";
                        color = "red";
                    } else if (diasRestantes <= 7) {
                        statusText = `${diasRestantes} ${language === "pt" ? "dias" : "days"}`;
                        color = "orange";
                    } else {
                        statusText = `${diasRestantes} ${language === "pt" ? "dias" : "days"}`;
                        color = "green";
                    }

                    return <span style={{ color }}>{statusText}</span>;
                },
            },
        ];


        const filteredPayments = payments.filter(payment => payment.next_payment_date !== null);

        return (
            <Table
                dataSource={filteredPayments || []}
                columns={columns}
                pagination={{ pageSize: 5 }}
                rowKey="client_email"
                size="small"
                rowClassName={rowClassName}
                scroll={{x:'max-content'}}
            />
        );
    };
  
  const fetchStatistics = async (id: number) => {
    console.log('Iniciando fetchStatistics com ID:', id);
    setLoading(true);
    try {
        const endpoints = [
            { key: "recentPurchases", url: `/compras/ultimasemana/${id}` },
            { key: "loggedUsers", url: `/users/logged` },
            { key: "stockReposition", url: `/estoquereposicao/${id}` },
            { key: "recentArticles", url: `/artigos/recentes/${id}` },
            { key: "purchaseCount", url: `/compras/contagem/${id}` },
            { key: "articleCount", url: `/artigos/contar/${id}` },
            { key: "totalSalesWithIva", url: `/vendas/total/iva/${id}` },
            { key: "regions", url: `/sales/regions` },
            { key: "numeroDespesas", url: `/numeroDespesas/${id}` }
        ];

        console.log('URLs a serem chamadas:', endpoints.map(e => URL_BASE + e.url));

        const results = await Promise.all(
            endpoints.map(async (endpoint) => {
                try {
                    console.log(`Chamando endpoint: ${endpoint.url}`);
                    const response = await fetch(`${URL_BASE}${endpoint.url}`, {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("user")}`
                        }
                    });

                    if (!response.ok) {
                        console.error(`Erro no endpoint ${endpoint.url}:`, response.status, response.statusText);
                        return { key: endpoint.key, data: null };
                    }

                    const jsonData = await response.json();
                    console.log(`Dados recebidos de ${endpoint.url}:`, jsonData);
                    return { key: endpoint.key, data: jsonData };
                } catch (error) {
                    console.error(`Erro ao chamar ${endpoint.url}:`, error);
                    return { key: endpoint.key, data: null };
                }
            })
        );

        const newStats = results.reduce((acc, curr) => {
            if (curr.data !== null) {
                acc[curr.key as keyof StatisticsData] = curr.data;
            }
            return acc;
        }, {} as StatisticsData);

        console.log('Estatísticas finais:', newStats);
        setStats(newStats);
    } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
    } finally {
        setLoading(false);
    }
};

  const renderRecentPurchases = () => (
    <List
      itemLayout="horizontal"
      dataSource={recentPurchases || []}
       pagination={{pageSize:5}}
      renderItem={(item:any) => (
        <List.Item>
          <List.Item.Meta
            avatar={<Avatar icon={<ShoppingCartOutlined />} />}
            title={item?.description}
            description={`${language === "pt" ? "Quantidade" : "Quantity"}: ${item?.quantity} | ${language === "pt" ? "Data" : "Date"}: ${item?.emissionDate}`}
          />
        </List.Item>
      )}
    />
  );

  const renderRecentArticles = () => (
    <Table
      dataSource={recentArticles || []}
      columns={[
        { title: "ID", dataIndex: "id", key: "id" },
        { title: language === "pt" ? "Descrição" : "Description", dataIndex: "descricao", key: "descricao" },
         { title: language === "pt" ? "Categoria" : "Category", dataIndex: "categoria", key: "categoria" },
      ]}
       pagination={{ pageSize: 5 }}
      rowKey="id"
       size="small"
    />
  );

  const renderRegionalSales = () => (
    <Table
    
      dataSource={stats?.regions || []}
      columns={[
        { title: language === "pt" ? "Região" : "Region", dataIndex: "region", key: "region" },
        { title: language === "pt" ? "Vendas" : "Sales", dataIndex: "sales", key: "sales" },
      ]}
     pagination={{pageSize:5}}
     rowKey="region"
     size="small"
      
    />
  );

  // Se 'hasErpDashboardView' for false, renderiza apenas uma tela vazia ou com imagem
if (!hasErpDashboardView) {
  return (
    <ErpLayout>
      <div
        style={{
          height: "100vh",
          backgroundImage: "url('/caminho/da-sua-imagem.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
    </ErpLayout>
  );
}

  return (
    <ErpLayout>
      <div style={{ padding: "24px", background: "#f0f2f5" }}>
        <Spin spinning={loading} tip={language === "pt" ? "Carregando estatísticas..." : "Loading statistics..."}>
          <Title level={2} style={{ textAlign: "center", marginBottom: "24px" }}>
              {language === "pt" ? "Bem-vindo ao Painel do CS ERP SaaS" : "Welcome to the CS ERP SaaS Dashboard"}
          </Title>
          <Paragraph style={{ textAlign: "center", marginBottom: "40px" }}>
              {language === "pt"
              ? "Acompanhe as principais métricas do sistema e mantenha-se atualizado com os dados mais recentes."
              : "Track key system metrics and stay up-to-date with the latest data."
          }
          </Paragraph>

          <div className="grid grid-cols-3 gap-5">
          
        
                <Card style={{width: "100%"}}>
                    <Statistic
                        title={language === "pt" ? "Itens em Estoque" : "Stock Items"}
                        value={stockReposition?.data?.totalReposition || 0}
                        prefix={<DatabaseOutlined style={{ color: "#52c41a" }} />}
                    />
                </Card>
           
              <Card style={{width: "100%"}}>
                <Statistic
                  title={language === "pt" ? "Compras Recentes" : "Recent Purchases"}
                  value={purchaseCount?.totalCompras || 0}
                  prefix={<ShoppingCartOutlined style={{ color: "#faad14" }} />}
                />
              </Card>
          
     
              <Card style={{width: "100%"}}>
                <Statistic
                   title={language === "pt" ? "Artigos Recentes" : "Recent Articles"}
                    value={articleCount?.total || 0}
                   prefix={<FileTextOutlined style={{ color: "#722ed1" }} />}
                />
              </Card>
        
          </div>

          <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
          
            <Col xs={24} sm={12} lg={8}>
              <Card title={language === "pt" ? "Pagamentos Pendentes" : "Pending Payments"} bordered={false} style={{ height: "100%" }}>
              {renderPayments()}
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Card title={language === "pt" ? "Estatísticas de Pagamentos" : "Payment Statistics"} bordered={false} style={{ height: "100%" }}>
                {renderRecentPurchases()}
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Card title={language === "pt" ? "Artigos Recentes" : "Recent Articles"} bordered={false} style={{ height: "100%" }}>
                {renderRecentArticles()}
              </Card>
            </Col>
          </Row>

          <Divider orientation="center" style={{ marginTop: "40px" }}>
            <BarChartOutlined style={{ color: "#1890ff" }} /> {language === "pt" ? "Estatísticas Gerais" : "General Statistics"}
          </Divider>

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={12}>
              <Card>
                <Statistic
                  title={language === "pt" ? "Total de Vendas" : "Total Sales"}
                    value={totalSalesWithIva?.totalComIva || 0}
                  prefix={<LineChartOutlined style={{ color: "#fa541c" }} />}
                  suffix="MZN"
                />
              </Card>
            </Col>
             <Col xs={24} sm={12} lg={12}>
              <Card>
                <Statistic
                   title={language === "pt" ? "Despesas Recentes" : "Recent Expenses"}
                     value={stats?.numeroDespesas || 0}
                    prefix={<MoneyCollectFilled style={{ color: "#13c2c2" }} />}
                />
              </Card>
            </Col>
          </Row>
        </Spin>
      </div>
    </ErpLayout>
  );
};

export default HomePage;

