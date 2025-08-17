"use client";

import { Layout, Menu } from "antd";
import { useRouter, usePathname } from "next/navigation";
import {
  BankOutlined,
  UserOutlined,
  FileTextOutlined,
  ImportOutlined,
  SaveOutlined,
  DashboardOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import AdminHeader from "../AdminHeader";
import { useLanguage } from "@/app/context/LanguageContext";

const { Sider, Content } = Layout;

const AdminLayout = ({ children }: any) => {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedKey, setSelectedKey] = useState<string>(pathname);
  const [collapsed, setCollapsed] = useState(false);
 const { language } = useLanguage();
  useEffect(() => {
    const savedCollapsed = localStorage.getItem("collapseds");
    if (savedCollapsed !== null) setCollapsed(JSON.parse(savedCollapsed));
  }, []);

  useEffect(() => {
    setSelectedKey(pathname);
  }, [pathname]);

  const handleMenuClick = (e: any) => {
    setSelectedKey(e.key);
    router.push(e.key);
  };

  const handleCollapseChange = (isCollapsed: boolean) => {
    setCollapsed(isCollapsed);
    localStorage.setItem("collapseds", JSON.stringify(isCollapsed));
  };

  const menuItems = [
    { key: "/administrador", icon: <DashboardOutlined />, label: language === "pt" ? "Painel" : "Dashboard" },
    { key: "/administrador/serie", icon: <FileTextOutlined />, label: "Série" },
    { key: "/administrador/iva", icon: <FileTextOutlined />, label: "Iva" },
    { key: "/administrador/utilizador", icon: <UserOutlined />, label: "Utilizador" },
    { key: "/administrador/ferramentas", icon: <ImportOutlined />, label: "Ferramentas" },
    { key: "/administrador/permission", icon: <ImportOutlined />, label: "Permissões" },
 //   { key: "/administrador/backup", icon: <SaveOutlined />, label: "Cópia de Segurança" },
  ];        

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={handleCollapseChange}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 51,
          transition: "all 0.3s",
        }}
      >
        <Menu
          theme="dark"
          mode="inline"
          onClick={handleMenuClick}
          items={menuItems}
          selectedKeys={[selectedKey]}
        />
      </Sider>
      <Layout
        className="site-layout"
        style={{
          marginLeft: collapsed ? 80 : 200,
          transition: "margin-left 0.3s ease",
        }}
      >
        <AdminHeader />
        <Content
          style={{
            padding: "24px",
            background: "#fff",
            minHeight: "calc(100vh - 64px)", // Ajusta para cobrir o restante da tela
            transition: "all 0.3s",
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
