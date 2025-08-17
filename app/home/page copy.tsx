/** @format */

"use client";

import React, { useEffect, useState } from "react";
import { Layout, Card, Row, Col, Typography, Button, Modal, Space, Menu, Dropdown } from "antd";
import {
  CalendarOutlined,
  BookOutlined,
  ShoppingOutlined,
  CreditCardOutlined,
  TeamOutlined,
  SettingOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  FacebookOutlined,
  InstagramFilled,
  WhatsAppOutlined,
  FilePdfOutlined,
  LockOutlined,
  DownOutlined,
} from "@ant-design/icons";
import "antd/dist/reset.css";
import { useLogin } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import Header from "@/components/he4der";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jwtDecode } from "jwt-decode";
import ChangePasswordModal from "./changeWp";

const { Content } = Layout;
const { Title } = Typography;

interface DecodedToken {
  id: number;
  posicao: string;
  perfil: string;
  email: string;
  exp: number;
}

interface PacoteData {
  pacote: string;
}
interface ModuleLink {
    href: string;
    label: string;
    icon: React.ReactNode;
}
const WELCOME_PT = "Estamos felizes em tê-lo conosco. Se precisar de ajuda, não hesite em nos contactar!";
const WELCOME_EN = "We are happy to have you with us. If you need any help, do not hesitate to contact us!";
const SUPPORT_EMAIL = "suporte@csadvogadosconsultores.co.mz";


const Start: React.FC = () => {
  const Router = useRouter();
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [isWelcomeVisible, setIsWelcomeVisible] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [userPackage, setUserPackage] = useState<string | null>(null);
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

    useEffect(() => {
    const fetchPacote = async () => {
        const token = localStorage.getItem("user");

        if (!token) {
            console.log("Token não encontrado");
            setUserPackage(null);
            return;
        }

        try {
            const decodedToken = jwtDecode<DecodedToken>(token);

            const currentTime = Math.floor(Date.now() / 1000);
            if (decodedToken.exp < currentTime) {
                console.log("Token expirado");
                setUserPackage(null);
                return;
            }

            const response = await fetch(`${URL_BASE}/admin/pacote/${decodedToken.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                console.error('Erro ao buscar dados do pacote');
                setUserPackage(null);
                return;
            }

            const data: PacoteData = await response.json();
            setUserPackage(data.pacote)

        } catch (error) {
            console.error("Erro:", error);
            setUserPackage(null);
        }
    };

    fetchPacote();
}, []);


  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const handlePasswordChange = (oldPassword: string, newPassword: string) => {
    console.log("Senha antiga:", oldPassword);
    console.log("Nova senha:", newPassword);
    setIsModalVisible(false);
  };
  const colors = {
    primary: theme === "light" ? "#0284c7" : "#ffffff",
    background: theme === "light" ? "#e6f3ff" : "#1E293B",
    cardBg: theme === "light" ? "#ffffff" : "#1E293B",
    text: theme === "light" ? "#1e3a8a" : "#ffffff",
  };

  const handleWelcomeClose = () => setIsWelcomeVisible(false);


  if (!userPackage) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <p style={{ color: colors.text }}>Carregando...</p>
      </div>
    );
  }

    // Determina os links com base no pacote
    const getModuleLinks = ():ModuleLink[] => {
        const links: ModuleLink[] = [
            { href: "erp", label: "ERP", icon: <CreditCardOutlined /> },
            { href: "settings", label: language === "pt" ? "Definições" : "Settings", icon: <SettingOutlined /> },
            { href: "documentation", label: "Material de apoio", icon: <FilePdfOutlined style={{fontSize:50}} /> },
        ];

        if (userPackage === "Profissional" || userPackage === "Executivo") {
            links.push({ href: "pos", label: "POS", icon: <ShoppingOutlined /> });
        }

        return links;
    };


const moduleLinks = getModuleLinks();

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-50 to-blue-100">
      <Layout
        style={{ minHeight: "100vh", backgroundColor: colors.background }}
      >
        <Header />
        <Content className="container mx-auto p-10">
        <div>

        <div className="flex w-full justify-end">


  {/* Modal para Alterar Senha */}
  <ChangePasswordModal
    visible={isModalVisible}
    onCancel={handleCloseModal}
  />
</div>;

    </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 text-center">
            {moduleLinks.map((link, index) => (
              <Link
                href={link.href}
                key={index}
                className="transition-transform transform hover:scale-105"
              >
                <Card
                  hoverable
                  style={{
                    borderRadius: "10px",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)",
                    background: colors.cardBg,
                    borderColor: "#cce4ff",
                    height: "200px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div className="text-6xl text-primary mb-3">
                     {link.icon}
                   </div>
                  <Card.Meta
                    title={
                      <span className="font-bold text-primary">
                         {link.label}
                      </span>
                    }
                    style={{ textAlign: "center" }}
                  />
                </Card>
              </Link>
            ))}
          </div>
        </Content>
        <Modal
          title={language === "pt" ? "Bem-vindo!" : "Welcome!"}
          open={isWelcomeVisible}
          onOk={handleWelcomeClose}
          onCancel={handleWelcomeClose}
          footer={[
            <Button key="ok" type="primary" onClick={handleWelcomeClose}>
              {language === "pt" ? "Ok" : "OK"}
            </Button>,
          ]}
        >
          <p>
            {language === "pt"
              ? WELCOME_PT
              : WELCOME_EN}{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-blue-600 hover:underline"
            >
             {SUPPORT_EMAIL}
            </a>
          </p>
        </Modal>
        <footer style={{ backgroundColor: '#001529', padding: '40px 0', color: '#ffffff', paddingTop:25 }} className='pt-10 mt-24 ' >
      <Row justify="space-between" gutter={[16, 16]} style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Coluna de informações da empresa */}
        <Col xs={24} sm={12} md={6}>
          <Space direction="vertical" size="small">
            <img
              src="/Login.png"
              alt="Logo cs advogado Servicos"
              style={{ width: '80px', marginBottom: '10px' }}
            />
            <p>CS Consultoria & Servicos</p>
            <p>Av. do Trabalho, EN1 km15,R/C</p>
            <p>Nampula, Moçambique</p>
            <p>NUIT: 106792763</p>
          </Space>
        </Col>

        {/* Links úteis */}
        <Col xs={24} sm={12} md={6}>
          <Title level={5} style={{ color: '#ffffff' }}>Links Úteis</Title>
          <Space direction="vertical" size="small">
            <Link href="#" style={{ color: '#ffffff' }}>Termos de Uso</Link>
            <Link href="#" style={{ color: '#ffffff' }}>Política de Privacidade</Link>
            <Link href="#" style={{ color: '#ffffff' }}>Suporte Técnico</Link>
            <Link href="#" style={{ color: '#ffffff' }}>Documentação</Link>
          </Space>
        </Col>

        {/* Contato e Suporte */}
        <Col xs={24} sm={12} md={6}>
          <Title level={5} style={{ color: '#ffffff' }}>Suporte e Contato</Title>
          <Space direction="vertical" size="small">
            <p><PhoneOutlined /> +258 86987 8000</p>
            <p><PhoneOutlined /> +258 85858 4000</p>
            <p><MailOutlined /> suporte@cs.co.mz</p>
            <p><EnvironmentOutlined /> Nampula, Moçambique</p>
          </Space>
        </Col>

        {/* Versão e Direitos Autorais */}
        <Col xs={24} sm={12} md={6}>
          <Title level={5} style={{ color: '#ffffff' }}>Sistema ERP</Title>
          <Space direction="vertical" size="small">
            <p>Versão 1.0.0</p>
            <p>© 2024 CS ERP SaaS, Lda. Todos os direitos reservados.</p>
            <Link href="#" style={{ color: '#1890ff' }}>Ver Notas de Atualização</Link>
          </Space>
        </Col>
      </Row>

      {/* Divisor */}
      <Row justify="center" style={{ borderTop: '1px solid #ffffff33', paddingTop: '20px' }}>
        {/* Redes sociais */}
        <Space size="large">
          <Link href="#" style={{ color: '#ffffff' }}><FacebookOutlined /></Link>
          <Link href="#" style={{ color: '#ffffff' }}><InstagramFilled /></Link>

        </Space>
      </Row>

      </footer>
      </Layout>
    </div>
  );
};

export default Start;