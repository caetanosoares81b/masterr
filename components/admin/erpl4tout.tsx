"use client";

import { Layout, Menu, message, Spin, MenuProps } from "antd";
import {
  DashboardOutlined,
  DollarOutlined,
  ShopOutlined,
  FileOutlined,
  UserOutlined,
  ShoppingOutlined,
  StockOutlined,
  CalculatorOutlined,
  PercentageOutlined, // Exemplo: para IVA, se desejar
} from "@ant-design/icons";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { useLanguage } from "@/app/context/LanguageContext";
import Header from "../he4der";

interface CustomJwtPayload extends JwtPayload {
  id: number;
  pacote?: string;
  plano?: {
    id: number;
    nome: string;
    funcionalidades?: string;
  };
  perfil: string;
  exp?: number;
  nome?: string;
  isAdmin?: boolean;
  permissions?: {
    relatorios?: {
      view?: boolean;
    };
    relatorio_financeiro?: {
      view?: boolean;
    };
  };
}

const { Sider, Content } = Layout;

export default function ErpLayout({ children }: any) {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState("");
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const [availableModules, setAvailableModules] = useState<string[]>([]);
  const [packData, setPackData] = useState<CustomJwtPayload | null>(null);
  const { language } = useLanguage();

  useEffect(() => {
    const fetchTokenData = () => {
      const token = localStorage.getItem("user");
      if (!token) {
        console.log("Token not found");
        setAvailableModules([]);
        setLoading(false);
        return;
      }
      try {
        const decodedToken = jwtDecode<CustomJwtPayload>(token);
        console.log("Decoded Token:", decodedToken);
        const currentTime = Math.floor(Date.now() / 1000);
        if (decodedToken.exp && decodedToken.exp < currentTime) {
          console.log("Token expired");    
          message.error(
            language === "pt"
              ? "Sessão expirada. Por favor, faça login novamente."
              : "Session expired. Please log in again.",
            3
          );
          router.push("/");
          setAvailableModules([]);
          return;
        }
        const modules = ["erp"];
        if (decodedToken.perfil === "admin") {
          modules.push("administrador");
        }
        setPackData(decodedToken);
        setAvailableModules(modules);
        console.log("Available Modules:", modules);
      } catch (error) {
        console.error("Error decoding token:", error);
        message.error(
          language === "pt"
            ? "Token inválido. Por favor, faça login novamente."
            : "Invalid token. Please log in again.",
          3
        );
        router.push("/");
        setAvailableModules([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTokenData();
  }, [router, language]);

  useEffect(() => {
    const savedCollapsed = localStorage.getItem("collapsed");
    const savedOpenKeys = localStorage.getItem("openKeys");
    if (savedCollapsed !== null) setCollapsed(JSON.parse(savedCollapsed));
    if (savedOpenKeys) setOpenKeys(JSON.parse(savedOpenKeys));
  }, []);

  useEffect(() => {
    setSelectedKey(pathname);
    const submenuKey = pathname.split("/")[2];
    if (submenuKey && !openKeys.includes(submenuKey)) {
      setOpenKeys((prev) => {
        const updatedKeys = [...prev, submenuKey];
        localStorage.setItem("openKeys", JSON.stringify(updatedKeys));
        return updatedKeys;
      });
    }
  }, [pathname, openKeys]);

  const handleCollapseChange = (isCollapsed: boolean) => {
    setCollapsed(isCollapsed);
    localStorage.setItem("collapsed", JSON.stringify(isCollapsed));
  };

  const handleOpenChange = (newOpenKeys: string[]) => {
    setOpenKeys(newOpenKeys);
    localStorage.setItem("openKeys", JSON.stringify(newOpenKeys));
  };

  const handleMenuClick = async (e: any) => {
    setSelectedKey(e.key);
    const parentKey = e.keyPath[1];
    if (parentKey && !openKeys.includes(parentKey)) {
      setOpenKeys((prev) => {
        const updatedKeys = [...prev, parentKey];
        localStorage.setItem("openKeys", JSON.stringify(updatedKeys));
        return updatedKeys;
      });
    }
    if (e.key !== pathname) {
      router.push(e.key);
    }
  };

  // Antes de definir os menus, obtenha se o usuário é admin:
  const isAdmin = packData?.isAdmin || packData?.perfil === "admin";
  console.log(packData)

  const getOperationsMenuItems = () => {
    if (!packData?.plano?.funcionalidades) return [];

    const funcs = packData.plano.funcionalidades
      .split(",")
      .map((f) => f.trim().toLowerCase());

    const allMenuItems = [
      {
        key: "/erp/operacoes/vendas",
        label: language === "pt" ? "Vendas" : "Sales",
        icon: <ShoppingOutlined />,
        nomeFuncionalidade: "vendas",
      },
      {
        key: "/erp/operacoes/compras",
        label: language === "pt" ? "Compras" : "Purchases",
        icon: <ShoppingOutlined />,
        nomeFuncionalidade: "compras",
      },
      {
        key: "/erp/operacoes/recebimentos",
        label: language === "pt" ? "Recebimentos" : "Receivables",
        icon: <DollarOutlined />,
        nomeFuncionalidade: "recebimentos",
      },
      {
        key: "/erp/operacoes/pagamentos",
        label: language === "pt" ? "Pagamentos" : "Payments",
        icon: <DollarOutlined />,
        nomeFuncionalidade: "pagamentos",
      },
      {
        key: "/erp/operacoes/despesas",
        label: language === "pt" ? "Despesas" : "Expenses",
        icon: <CalculatorOutlined />,
        nomeFuncionalidade: "despesas",
      },
      {
        key: "/erp/inventarios/inventario",
        label: language === "pt" ? "Inventários" : "Inventory",
        icon: <StockOutlined />,
        nomeFuncionalidade: "inventário",
      },
      {
        key: "/erp/operacoes/relatorios",
        label: language === "pt" ? "Relatórios" : "Reports",
        icon: <FileOutlined />,
        nomeFuncionalidade: "relatórios",
        hidden: !isAdmin && !(packData?.permissions?.relatorios?.view)
      }
    ];

    return allMenuItems
      .filter((item) => funcs.includes(item.nomeFuncionalidade))
      .filter((item) => !item.hidden);
  };

  const getExpenseManagementMenuItems = () => {
    if (!packData?.plano?.funcionalidades) return [];

    const funcs = packData.plano.funcionalidades
      .split(",")
      .map((f) => f.trim().toLowerCase());

    const expenseItems = [
      {
        key: "/erp/gestao_de_projectos",
        label: language === "pt" ? "Projectos" : "Projects",
        icon: <ShopOutlined />,
        nomeFuncionalidade: "projectos",
      },
      {
        key: "/erp/gestao_de_projectos/colaboradores",
        label: language === "pt" ? "Colaboradores" : "Staff",
        icon: <CalculatorOutlined />,
        nomeFuncionalidade: "colaboradores",
      },
      {
        key: "/erp/gestao_de_projectos/outros",
        label: language === "pt" ? "Outras" : "Other",
        icon: <StockOutlined />,
        nomeFuncionalidade: "outros",
      },
    ];

    return expenseItems.filter((item) =>
      funcs.includes(item.nomeFuncionalidade)
    );
  };

  const menuItems: MenuProps['items'] = [
    // Itens fixos (não dependem das funcionalidades)
    {
      key: "/erp",
      icon: <DashboardOutlined />,
      label: language === "pt" ? "Painel" : "Dashboard",
    },
    {
      key: "artigos",
      icon: <ShopOutlined />,
      label: language === "pt" ? "Gestão de Artigos" : "Articles",
      children: [
        {
          key: "/erp/artigos",
          icon: <ShopOutlined />,
          label: language === "pt" ? "Artigos" : "Articles",
        },
        {
          key: "/erp/artigos/iva",
          icon: <PercentageOutlined />,
          label: "IVA",
        },
        {
          key: "/erp/artigos/armazem",
          icon: <StockOutlined />,
          label: language === "pt" ? "Armazém" : "Warehouse",
        },
        {
          key: "/erp/artigos/familia",
          icon: <ShopOutlined />,
          label: language === "pt" ? "Família" : "Family",
        },
        {
          key: "/erp/artigos/sub-familia",
          icon: <ShopOutlined />,
          label: "Sub-família",
        },
      ],
    },
    // Itens filtrados pelas funcionalidades do plano
    {
      key: "/erp/clientes",
      icon: <UserOutlined />,
      label: language === "pt" ? "Gestão de Clientes" : "Clients",
    },
    {
      key: "/erp/fornecedores",
      icon: <ShoppingOutlined />,
      label: language === "pt" ? "Gestão de Fornecedores" : "Suppliers",
    },
    {
      key: "expense_management",
      icon: <ShopOutlined />,
      label: language === "pt" ? "Gestão de Despesas" : "Expense Management",
      children: getExpenseManagementMenuItems(),
    },
    {
      key: "operacoes",
      icon: <DollarOutlined />,
      label: language === "pt" ? "Operações" : "Operations",
      children: getOperationsMenuItems(),
    },
    // Item adicional para Relatório Financeiro
    ...(packData?.plano?.funcionalidades &&
    packData.plano.funcionalidades
      .split(",")
      .map((f) => f.trim().toLowerCase())
      .includes("relatório financeiro")
      ? [
          {
            key: "/erp/relatorios",
            icon: <FileOutlined />,
            label:
              language === "pt"
                ? "Relatório Financeiro"
                : "Financial Reports",
            hidden: !isAdmin && !(packData?.permissions?.relatorio_financeiro?.view)
          },
        ]
      : []),
  ].filter(item => !item?.hidden);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <Spin size="large" />
          <p className="mt-4 text-gray-600">
            {language === "pt" ? "Carregando..." : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  // Define as larguras para o sidebar expandido e colapsado
  const expandedWidth = 230;
  const collapsedWidth = 80;

  return (
    <Layout style={{ minHeight: "100vh" }} className="relative">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={handleCollapseChange}
        width={expandedWidth}
        collapsedWidth={collapsedWidth}
        className="shadow-lg transition-all duration-300 ease-in-out"
        style={{
          overflow: "auto",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div className="p-4 mb-4">
          <h1 className="text-xl font-bold text-white text-center transition-all duration-300">
            {!collapsed ? "Sistema ERP" : "ERP"}
          </h1>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          openKeys={openKeys}
          onClick={handleMenuClick}
          onOpenChange={handleOpenChange}
          items={menuItems}
          className="border-r-0"
        />
      </Sider>
      <Layout
        className="transition-all duration-300 ease-in-out"
        style={{ 
          marginLeft: collapsed ? collapsedWidth : expandedWidth,
        }}
      >
        <Header />
        <Content className="site-layout-background">
          <div 
            className="bg-white p-4" 
            style={{ 
              minHeight: '100vh',
              marginTop: '64px', // Add top margin to account for header height
              overflow: 'auto'   // Allow content to scroll
            }}
          >
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
