/** @format */

"use client";

import React, { useEffect, useState } from "react";
import { Layout, Card, Row, Col, Typography, Button, Modal, Space, Menu, Dropdown, Spin } from "antd";
import {
  ShoppingOutlined,
  CreditCardOutlined,
  SettingOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  FacebookOutlined,
  InstagramFilled,
  FilePdfOutlined,
  ContactsFilled,
} from "@ant-design/icons";
import "antd/dist/reset.css";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import Header from "@/components/he4der";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jwtDecode } from "jwt-decode";
import { useLogin } from "../context/AuthContext";
import { decode } from "jsonwebtoken";

const { Content } = Layout;
const { Title } = Typography;

interface DecodedToken {
  empresaId: any
  id: number;
  nome: string;
  pacote: string | null;
  isAdmin: boolean;
  isVendedor: boolean;
  isSupervisor: boolean;
  empresa_id: number | null;
  empresa?: {
    id: number;
    nome: string;
    codigo: string;
    pacote: string;
  };
  exp: number;
  iat: number;
  permissions: {
    [key: string]: boolean | { create?: boolean; view?: boolean } | undefined;
    acesso_pos?: {
      create?: boolean;
      view?: boolean;
    };
  };
}

interface PacoteData {
  pacote: string;
  numero_utilizadores: number | null;
  numero_empresas: number;
}

interface LogoResponse {
  // O campo logoUrl já contém a string da imagem em base64, por exemplo, "data:image/png;base64,iVBORw0K..."
  logoUrl: string;}

const Start: React.FC = () => {
  const Router = useRouter();
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [isWelcomeVisible, setIsWelcomeVisible] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [pacoteData, setPacoteData] = useState<any>(null);
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<number | null>(null);
  const [decodedToken, setDecodedToken] = useState<DecodedToken | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
    const { token, logout, isAuthenticated } = useLogin();
  const handleWelcomeClose = () => {
    setIsWelcomeVisible(false);
  };

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const handlePasswordChange = (oldPassword: string, newPassword: string) => {
    console.log("Senha antiga:", oldPassword);
    console.log("Nova senha:", newPassword);
    setIsModalVisible(false); // Fechar o modal após alterar a senha
  };
  const colors = {
    primary: theme === "light" ? "#0284c7" : "#ffffff", // Tailwind: light -> sky-500, dark -> white
    background: theme === "light" ? "#e6f3ff" : "#1E293B", // Tailwind: light -> custom color, dark -> slate-800
    cardBg: theme === "light" ? "#ffffff" : "#1E293B", // Tailwind: light -> white, dark -> slate-800
    text: theme === "light" ? "#1e3a8a" : "#ffffff", // Tailwind: light -> blue-800, dark -> white
  };
  
useEffect(() => {
  const companyData = localStorage.getItem("companyData");
  if(token) {
    try {
      const decodedUser: DecodedToken = decode(token) as DecodedToken;
      
     
      if(decodedUser.isAdmin===false ){
        console.log("ooooooooo",decodedUser);
        console.log(decodedUser.isAdmin)
                 setCompanyId(decodedUser.empresa_id);
  
       
      }else{
        if(companyData){
                 
          const companyDataJson = JSON.parse(companyData);
          console.log("dados",companyDataJson)
          console.log(companyDataJson)
          setCompanyId(companyDataJson.id);
     
        }
        
      }
    } catch (error) {
      console.error("Error decoding token:", error);
    }
  }
}, [token]);

  useEffect(() => {
   localStorage.removeItem('logoImage');
    // Função para buscar a imagem em base64 na API e armazená-la no localStorage
    const fetchLogo = async () => {
      try {
        // Ajuste a URL conforme necessário, por exemplo, 'http://localhost:3000/empresa/1/logo'
       console.log('URL_BASE:', );
        const response = await fetch(`${URL_BASE}/empresaLogo/${companyId}`);
        if (!response.ok) {
          throw new Error(`Erro na requisição: ${response.status}`);
        }
        const data: LogoResponse = await response.json();
        // Armazena a imagem em base64 no localStorage
       // console.log('Imagem em base64:', data.logoUrl);
        localStorage.setItem('logoImage', data.logoUrl);
        setLogoBase64(data.logoUrl);
      } catch (err: any) {
        console.error('Erro ao buscar a imagem:', err);
        setError(err.message);
      }
    };

    // Verifica se já há uma imagem armazenada no localStorage
    if (typeof window !== 'undefined') {
      const storedLogo = localStorage.getItem('logoImage');
      if (storedLogo) {
        setLogoBase64(storedLogo);
      } else {
        fetchLogo();
      }
    }
  }, [companyId]);
  
  useEffect(() => {
    const fetchPacote = async () => {
      const token = localStorage.getItem("user");
      if (!token) {
        console.log("Token não encontrado");
        Router.push("/");
        return;
      }

      try {
        const decodedToken = jwtDecode<DecodedToken>(token);
        console.log("Token decodificado:", decodedToken);
     
        console.log('EmpresaId:', decodedToken.empresaId);
        setDecodedToken(decodedToken);
        const currentTime = Math.floor(Date.now() / 1000);
        if (decodedToken.exp < currentTime) {
          console.log("Token expirado");
          localStorage.clear();
          Router.push("/");
          return;
        }

        // Libera todos os módulos para qualquer usuário
        const modulos = ["erp", "pos", "settings", "apoio", "documentation", "admin"];
        setPacoteData(modulos);
        console.log("Módulos disponíveis:", modulos);

      } catch (error) {
        console.error("Erro:", error);
        setPacoteData([]);
      }
    };

    fetchPacote();
  }, [Router, URL_BASE]); 

  console.log("PacoteData atual:", pacoteData);

  if (!pacoteData) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.background,
      }}>
        <p style={{ color: colors.text }}>Carregando...</p>
      </div>
    );
  }

  const isCardEnabled = (modulo: string) => {
    if (!decodedToken) return false;
    
    // If the user is an admin, grant full access without checking permissions.
    if (decodedToken.isAdmin) return true;
    
    if (!decodedToken.permissions) return false;
    
    if (modulo === "pos") {
      return decodedToken.permissions.acesso_pos
        ? !!decodedToken.permissions.acesso_pos.view
        : false;
    }
    if (modulo === "erp") {
      const acessoErp = decodedToken.permissions.acesso_erp;
      if (typeof acessoErp === "object" && acessoErp !== null) {
        return !!acessoErp.view;
      }
      return !!acessoErp;
    }
    if (modulo === "settings") {
      const acessoConfig = decodedToken.permissions.acesso_config;
      if (typeof acessoConfig === "object" && acessoConfig !== null) {
        return !!acessoConfig.view;
      }
      return !!acessoConfig;
    }
    if (modulo === "admin") {
      const acessoAdmin = decodedToken.permissions.acesso_admin;
      if (typeof acessoAdmin === "object" && acessoAdmin !== null) {
        return !!acessoAdmin.view;
      }
      return !!acessoAdmin;
    }
    return true;
  };
  

  const getCardStyle = (modulo: string): React.CSSProperties => {
    return cardStyle;
  };

  const cardStyle = {
    borderRadius: "10px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)",
    background: colors.cardBg,
    borderColor: "#cce4ff",
    height: "200px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div className="relative">
      {isLoading && (
        <div className="fixed inset-0 flex justify-center items-center z-50 bg-black bg-opacity-25">
          <Spin size="large" />
        </div>
      )}
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-50 to-blue-100">
        <Layout style={{ minHeight: "100vh", backgroundColor: colors.background }}>
          <Header />
          <Content className="container mx-auto p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
              {pacoteData.map((modulo: string, index: number) => {
                let icon;
                let title;
                let route;

                switch (modulo) {
                  case "pos":
                    icon = <ShoppingOutlined className="text-6xl text-primary mb-3" />;
                    title = "POS";
                    route = "/pos";
                    break;
                  case "erp":
                    icon = <CreditCardOutlined className="text-6xl text-primary mb-3" />;
                    title = "ERP";
                    route = "/erp";
                    break;
                  case "settings":
                    icon = <SettingOutlined className="text-6xl text-primary mb-3" />;
                    title = language === "pt" ? "Definições" : "Settings";
                    route = "/definicoes";
                    break;
                  case "documentation":
                    icon = <FilePdfOutlined className="text-6xl text-primary mb-3" />;
                    title = "Documentação";
                    route = "/documentacao";
                    break;
                  case "admin":
                    icon = <SettingOutlined className="text-6xl text-primary mb-3" />;
                    title = "Admin";
                    route = "/administrador";
                    break;
                  default:
                    return null;
                }

                return (
                  <div
                    key={index}
                    onClick={() => {
                      if (isCardEnabled(modulo)) {
                        setIsLoading(true);
                        Router.push(route);
                      }
                    }}
                    className="cursor-pointer transition-transform transform hover:scale-105"
                  >
                    <Card hoverable style={getCardStyle(modulo)}>
                      {icon}
                      <Card.Meta
                        title={
                          <span className="font-bold text-primary">
                            {title}{" "}
                            {!isCardEnabled(modulo) && (
                              <i style={{ color: "red" }}>(Sem permissão de acesso)</i>
                            )}
                          </span>
                        }
                        style={{ textAlign: "center" }}
                      />
                    </Card>
                  </div>
                );
              })}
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
                ? "Estamos felizes em tê-lo conosco. Se precisar de ajuda, não hesite em nos contactar!"
                : "We are happy to have you with us. If you need any help, do not hesitate to contact us!"}{" "}
              <a
                href="mailto:suporte@csadvogadosconsultores.co.mz"
                className="text-blue-600 hover:underline"
              >
                suporte@csadvogadosconsultores.co.mz
              </a>
            </p>
          </Modal>
          <footer style={{ backgroundColor: '#001529', padding: '40px 0', color: '#ffffff', paddingTop:25 }} className='pt-10 mt-24 ' >
        <Row justify="space-between" gutter={[16, 16]} style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Coluna de informações da empresa */}
          <Col xs={24} sm={12} md={6}>
            <Space direction="vertical" size="small">
              <img
                src="/Login2.png"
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
              <p> 2024 CS ERP SaaS, Lda. Todos os direitos reservados.</p>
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
    </div>
  );
};

export default Start;
