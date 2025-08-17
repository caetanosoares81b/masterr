"use client";

import React, { ReactNode } from "react";
import { Layout, Menu } from "antd";
import {
  SettingOutlined,
  UserOutlined,
  AppstoreOutlined,
  ShopOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";  // Importando o useRouter
import Header from "@/components/he4der";

const { Content, Sider } = Layout;

interface MainLayoutProps {
  children: ReactNode;
  activeMenu: string;
  onMenuClick: (menuKey: string) => void;
}

const MainLayout= ({ children, activeMenu, onMenuClick }:any) => {
  const router = useRouter();  // Iniciando o useRouter

  const handleMenuClick = (e: { key: string }) => {
    // Atualizando o estado do menu ativo
    if (typeof onMenuClick === "function") {
      onMenuClick(e.key);
    }

    // Redirecionando para a página correspondente
    switch (e.key) {
      case "definicoes/sistema":
        router.push("/definicoes/sistema");
        break;
      case "definicoes/preferencias":
        router.push("/definicoes/preferencias");
        break;
      case "pos":
        router.push("/definicoes/pos");
        break;
      case "printers":
        router.push("/definicoes/printers");
        break;
      default:
        break;
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        theme="light"
        width={250}
        style={{
          backgroundColor: "#f4f4f4",  // Cor de fundo suave
          borderRight: "1px solid #E0E0E0",
          boxShadow: "2px 0 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Menu
          mode="inline"
          selectedKeys={[activeMenu]}
          onClick={handleMenuClick}
          style={{
            height: "100%",
            borderRight: "none",
          }}
        >
          {/* Menu "Usuário" com cor de destaque */}
          <Menu.Item
            key="definicoes/users"
            icon={<UserOutlined />}
            style={{
              backgroundColor: activeMenu === "definicoes/users" ? "#005A8D" : "transparent",  // Azul escuro
              color: activeMenu === "definicoes/users" ? "#fff" : "#333",
            }}
          >
            Usuários
          </Menu.Item>

          {/* Outros itens com cores inspiradas no Primavera ERP */}
          <Menu.Item
            key="definicoes/sistema"
            icon={<SettingOutlined />}
            style={{
              backgroundColor: activeMenu === "definicoes/sistema" ? "#D84C4C" : "transparent",  // Vermelho suave para alertas
              color: activeMenu === "definicoes/sistema" ? "#fff" : "#333",
            }}
          >
            Sistema
          </Menu.Item>
          <Menu.Item
            key="definicoes/preferencias"
            icon={<AppstoreOutlined />}
            style={{
              backgroundColor: activeMenu === "definicoes/preferencias" ? "#006400" : "transparent",  // Verde escuro
              color: activeMenu === "definicoes/preferencias" ? "#fff" : "#333",
            }}
          >
            Preferências
          </Menu.Item>
          <Menu.Item
            key="pos"
            icon={<ShopOutlined />}
            style={{
              backgroundColor: activeMenu === "pos" ? "#FFA500" : "transparent",  // Laranja suave
              color: activeMenu === "pos" ? "#fff" : "#333",
            }}
          >
            POS
          </Menu.Item>
          <Menu.Item
            key="printers"
            icon={<PrinterOutlined />}
            style={{
              backgroundColor: activeMenu === "printers" ? "#FFD700" : "transparent",  // Amarelo
              color: activeMenu === "printers" ? "#fff" : "#333",
            }}
          >
            Impressoras
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout>
        <Header />
        <Content style={{ padding: "24px", backgroundColor: "#f9f9f9" }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
