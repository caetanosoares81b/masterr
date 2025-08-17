"use client";

import { Layout, Menu, message, Spin } from "antd";
import { UserAddOutlined, UsergroupAddOutlined ,BankOutlined} from "@ant-design/icons";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useLanguage } from "@/app/context/LanguageContext";
import Header from "../he4der";
const { Sider, Content } = Layout;
export default function SuperAdminLayout({ children }: any) {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState("");
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true); 
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  
  useEffect(() => {
    setLoading(false);
  }, []);

  useEffect(() => {
    setSelectedKey(pathname);
  }, [pathname]);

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
    if (e.key !== pathname) {
      await router.push(e.key);
    }
  };
const menuItems = [
    {
      key: "/superadmin",
      icon: <UserAddOutlined />,
      label: language === "pt" ? "Cadastrar Super Usuário" : "Register Super User",
    },
    {
      key: "/superadmin/gerenciar",
      icon: <UsergroupAddOutlined />,
      label: language === "pt" ? "Gerenciar" : "Manage",
    },
    {
      key: "/administrador/empresa",
      icon: <BankOutlined />,
      label: language === "pt" ? "Gerenciar" : "Manage",
    },
  ];
if (loading) {
    // Renderize um indicador de carregamento enquanto o token é verificado
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Spin size="large" />
      </div>
    );
  }
   return (
    <Layout style={{ minHeight: "100vh", zIndex: 50 }}>
      <Sider collapsible collapsed={collapsed} onCollapse={handleCollapseChange} style={{ zIndex: 51 }}>
        <div className="logo" style={{ color: "white", padding: "16px", textAlign: "center", zIndex: 50 }}>
          <h1 className="xl font-semibold">Super Admin</h1>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          openKeys={openKeys}
          onClick={handleMenuClick}
          onOpenChange={handleOpenChange}
          items={menuItems}
        />
      </Sider>
      <Layout className="site-layout">
        <Header />
        <Content style={{ margin: "16px", backgroundColor: "#fff" }}>{children}</Content>
      </Layout>
    </Layout>
  );
}
