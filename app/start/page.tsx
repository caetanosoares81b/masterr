"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, Button, Typography, Row, Col, Spin, notification } from "antd";
import { BankOutlined, LogoutOutlined, SettingFilled } from "@ant-design/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import "./EmpresasPage.css";

const { Title } = Typography;

interface Empresa {
  userId: number | null;
  codigo: string;
  descricao: string;
  logotipoUrl?: string | null;
}

interface DecodedToken {
  plano: any;
  id: number;
  nome: string;
  isAdmin: boolean;
  isVendedor: boolean;
  isSupervisor: boolean;
  pacote: string;
  iat: number;
  exp: number;
}

const EmpresasPage = () => {
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  // States
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isVendedor, setIsVendedor] = useState(false);
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [pacote, setPacote] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [nomePacote, setNomePacote] = useState<string | null>(null);

  const router = useRouter();

  // Token Validation
  const validateToken = useCallback((token: string) => {
    try {
      const decodedToken = jwtDecode<DecodedToken>(token);
      console.log('Token decodificado:', decodedToken);
      const currentTime = Date.now() / 1000;

      if (decodedToken.exp && decodedToken.exp < currentTime) {
        throw new Error("Token expirado");
      }
      return decodedToken;
    } catch (error) {
      console.error("Token inválido ou expirado", error);
      router.push("/");
      return null;
    }
  }, [router]);

  // Effects
  useEffect(() => {
    const userToken = localStorage.getItem("user");
   
    
    if (!userToken) {
      router.push("/");
      return;
    }

    try {
      const decodedToken = jwtDecode<DecodedToken>(userToken);
      console.log('Token decodificado:', decodedToken);
      setNomePacote(decodedToken.plano.nome);
      
      // Verificar expiração
      const currentTime = Math.floor(Date.now() / 1000);
      if (decodedToken.exp < currentTime) {
        console.log("Token expirado");
        localStorage.clear();
        router.push("/");
        return;
      }

      setUserId(decodedToken.id);
      setIsAdmin(decodedToken.isAdmin);
      setIsVendedor(decodedToken.isVendedor);
      setIsSupervisor(decodedToken.isSupervisor);
      setPacote(decodedToken.pacote);

      // Redirecionamento baseado em permissões
      if (decodedToken.isAdmin) {
        // fetchEmpresas();
      } else if (decodedToken.isVendedor || decodedToken.isSupervisor) {
        router.push("/erp");
      } else {
        router.push("/");
      }
    } catch (error) {
      console.error('Erro ao decodificar token:', error);
      router.push("/");
    }
  }, [router]);

  const fetchEmpresas = useCallback(async () => {
    if (userId === null) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("user");
      console.log('Fazendo requisição para:', `${URL_BASE}/empresasporId/${userId}`);
      console.log('UserId:', userId);
      
      const response = await fetch(`${URL_BASE}/empresasporId/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Erro da API:', errorData);
        throw new Error('Erro ao buscar empresas');
      }

      const data = await response.json();
      console.log('Dados recebidos:', data);
      setEmpresas(data);
    } catch (error) {
     
    } finally {
      setLoading(false);
    }
  }, [userId, URL_BASE]);

  useEffect(() => {
    if (userId) {
      fetchEmpresas();
      localStorage.removeItem("logoImage");
      localStorage.removeItem("companyData");
    }
  }, [userId, fetchEmpresas]);

  // Logout handler
  const handleLogout = () => {
    setPageLoading(true);
    localStorage.clear();
    router.push("/");
  };

  const handleConfiguracao = () => {
    setPageLoading(true);
    router.push("/administrador/empresa");
  };

  const navigateWithPreload = (path: string) => {
    setPageLoading(true);
    router.push(path);
  };

  // Renderização condicional baseada nos roles
  if (!isAdmin || loading || pageLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="empresas-container flex flex-col h-full">
      {/* Header */}
      <div className="header-container h-full flex flex-col gap-5 top-0 right-0 justify-end p-5 h-screan fixed rigth-0 md:justify-start">
       <div className="flex p-5 rounded-lg flex-col gap-3  bg-slate-950/75 flex-start">
       <Button
          type="primary"
          danger
          onClick={handleLogout}
          icon={<LogoutOutlined />}
          className="header-logout-button transition-all hover:scale-105"
        />

        {isAdmin && (
          <Button
            type="dashed"
            onClick={handleConfiguracao}
            icon={<BankOutlined />}
            className="header-logout-button transition-all hover:scale-105"
          />
        )}
       </div>
      </div>

      {/* Logo */}
      <div className="w-full flex justify-start px-36 mt-4">
        <img src="/Login.png" alt="Logotipo da empresa" className="header-logo w-56" />
      </div>

      {/* Empresas Section */}
      <div className="w-[70%] flex justify-center items-center">
        <div className="glass-effect md:p-6 m-6 h-auto rounded-md shadow-lg backdrop-blur-lg ">
          {empresas.length > 0 ? (
            <>
              <div className="mb-4">
                <Title level={4}>Pacote Atual: {nomePacote}</Title>
              </div>
              <Row gutter={[24, 24]} justify="center">
                {empresas.map((empresa) => (
                  <Col key={empresa.codigo} xs={24} sm={12} md={8} lg={6}>
                    <Card
                      className="empresa-card transition-all hover:shadow-xl"
                      hoverable
                      cover={
                        <img
                          alt={empresa.descricao}
                          src={empresa.logotipoUrl || "/placeholder.png"}
                          className="empresa-image"
                        />
                      }
                      onClick={() => {
                        localStorage.setItem("companyData", JSON.stringify(empresa));
                        
                        navigateWithPreload("/home");
                      }}
                    >
                      <Card.Meta title={empresa.descricao} />
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          ) : (
            <div className="empty-state text-center ">
              <Title level={3}>Nenhuma empresa cadastrada</Title>
              {isAdmin && (
                <Button type="primary" size="large" onClick={() => navigateWithPreload("/administrador/empresa")}>
                  Cadastre sua empresa
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmpresasPage;
