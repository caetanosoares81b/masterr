"use client";
import { Layout, Menu, Typography } from "antd";
import {
  DashboardOutlined,
  DollarOutlined,
  StockOutlined,
  UserOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "../he4der";


const { Sider, Content, Footer } = Layout;
const { Title } = Typography;

export default function CustomLayout({ children }: any) {
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const toggle = () => {
    setCollapsed(!collapsed);
  };

  const handleMenuClick = async (e: any) => {
    await router.push(e.key);
  };

  const menuItems = [
    { key: "/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
    { key: "/administrador/faturacao", icon: <DollarOutlined />, label: "Vendas" },
  
    { key: "/administrador/user", icon: <UserOutlined />, label: "Usuários" },
    { key: "/administrador/Configuracao", icon: <SettingOutlined />, label: "Configurações" },
  ];

  useEffect(() => {
    // Simula o carregamento de dados
    const loadData = () => {
      setTimeout(() => {
        setLoading(false);
      }, 2000); // Tempo de carregamento simulado
    };

    loadData();
  }, []);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <div className=" pt-24"> </div>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={toggle}
        breakpoint="md"
        collapsedWidth="0"
        style={{ zIndex: 10 }}
      >
        <div className="logo" style={{ color: "white", padding: "16px", textAlign: "center" }}>
        dashboard
        </div>
        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={["/dashboard"]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{
            color: "#fff",
            borderRight: "none",
          }}
        />
      </Sider>

      <Layout className="site-layout">
        {/* Header */}
        <Header />
          <div className="pt-"></div>
        {/* Conteúdo com preloader */}

        <Content style={{ margin: "16px" }}>
          {loading ? (
            <div className="fixed inset-0 bg-white bg-opacity-75 flex justify-center items-center z-50">
              <div className="border-t-4 border-blue-500 border-solid w-12 h-12 rounded-full animate-spin"></div>
            </div>
          ) : (
            children
          )}
        </Content>
  
        {/* Footer (visível apenas em telas pequenas) */}
        <Footer className="  text-white fixed bottom-0 left-0 right-0 flex justify-around md:hidden">
          <div className="sidebar-item">
            <DashboardOutlined />
          </div>
          <div className="sidebar-item">
            <DollarOutlined />
          </div>
          <div className="sidebar-item">
            <StockOutlined />
          </div>
          <div className="sidebar-item">
            <SettingOutlined />
          </div>
        </Footer>
      </Layout>
    </Layout>
  );
}
