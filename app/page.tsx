"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FacebookFilled, InstagramFilled, LockOutlined, UserOutlined, GlobalOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons';
import { Button, Form, Input, notification, Spin, message, Select } from 'antd';
import { useRouter } from 'next/navigation';
import { useLanguage } from './context/LanguageContext';
import { useLogin } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import { jwtDecode } from 'jwt-decode';

interface ApiResponse {
  token: string;
  user: { id: number };
  redirect?: boolean;
  redirectTo?: string;
  message?: string;
  networkError?: boolean;
}

interface DecodedToken {
  id: string;
  isAdmin?: boolean;
  isVendedor?: boolean;
  isSupervisor?: boolean;
  exp: number;
  iat: number;
}

export default function Home() {
    const Router = useRouter();
    const { login } = useLogin();
    const { language, setLanguage } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const [loading, setLoading] = useState(false);
    const [nome, setNome] = useState<string | undefined>(undefined);
    const [senha, setSenha] = useState<string | undefined>(undefined);
    const [initialLoading, setInitialLoading] = useState(true);
    const [apiError, setApiError] = useState<string | null>(null); // Adiciona o estado para erros de API


    useEffect(() => {
        const timer = setTimeout(() => setInitialLoading(false), 1000);
        return () => clearTimeout(timer);
    }, []);

    const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

    const onFinish = async () => {
      setLoading(true);
      setApiError(null); 
      localStorage.removeItem('user');
      localStorage.removeItem('companyData');
      localStorage.removeItem('logoImage');
      localStorage.clear();
      try {
        console.log("Iniciando o processo de login...");
        const response = await fetch(`${URL_BASE}/login`, {
          method: "POST",
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome, senha }),
        });

        if (!response.ok) {
          const errorData: ApiResponse = await response.json();
          console.error("Erro na resposta do servidor:", response.status, response.statusText, errorData);

          if (response.status === 503 && errorData.networkError) {
            notification.error({
              message: language === 'pt' ? "Erro de Conexão" : "Connection Error",
              description: language === 'pt'
                ? 'Houve um erro de rede. Verifique sua conexão com a internet e tente novamente.'
                : 'There was a network error. Please check your internet connection and try again.'
            });
            setApiError(
              language === 'pt' ? 'Erro de conexão com a rede.' : 'Network connection error.'
            );
          } else if (response.status === 500 && errorData.message?.includes('banco de dados')) {
            notification.error({
              message: language === 'pt' ? 'Erro no Servidor' : 'Server Error',
              description: language === 'pt'
                ? 'Erro de conexão com o banco de dados. Tente novamente mais tarde.'
                : 'Database connection error. Please try again later.'
            });
            setApiError(
              language === 'pt' ? 'Erro de conexão com o banco de dados.' : 'Database connection error.'
            );
          } else {
            // Usa a mensagem do back-end ou o fallback de acordo com o idioma
            const msg = errorData.message || 
              (language === 'pt' ? "Credenciais inválidas. Tente novamente." : "Invalid credentials. Please try again.");

            notification.error({
              message: language === 'pt' ? "Acesso Negado" : "Access Denied",
              description: msg,
            });
            setApiError(msg);
          }

          throw new Error("Erro ao logar");
        }

        const data: ApiResponse = await response.json();
        console.log("Dados recebidos:", data);

        // Salvar token e dados do usuário
        login(data.token);
        localStorage.setItem('user', data.token);

        try {
          const decodedToken = jwtDecode<DecodedToken>(data.token);
          localStorage.setItem('userId', decodedToken.id);

          if (decodedToken.isAdmin) {
            Router.push("/verification");
          } else if (decodedToken.isVendedor) {
            Router.push("/pos");
          } else if (decodedToken.isSupervisor) {
            Router.push("/home");
          } else {
            Router.push("/home");
          }
        } catch (err) {
          console.error('Erro ao decodificar token:', err);
          Router.push("/home");
        }
      } catch (error) {
        console.error("Erro durante o login:", error);
      } finally {
        setLoading(false);
      }
    };

    const onFinishFailed = (errorInfo: any) => {
        message.error(language === 'pt' ? 'Falha na submissão, por favor verifique o formulário.' : 'Submission failed, please check the form.');
    };

    const handleLanguageChange = (value: 'pt' | 'en') => setLanguage(value);

    return (
      <main className={`flex min-h-screen flex-col items-center justify-center bg-slate-200 dark:bg-slate-800 h-screen relative ${theme === 'dark' ? 'bg-slate-800' : ''}`}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/75 dark:bg-black/75 z-50">
            <Spin size="large" />
          </div>
        )}
        <div className='md:w-full flex justify-center items-center dark:bg-slate-800 h-screen'>
          <img src="/bck0.png" alt="Background" className='md:w-[60%] w-full' />
        </div>
        <div className="/bg-white/90 dark:bg-gray-900  p-5 flex absolute items-center justify-center md:space-x-8 h-96">
          <Form
            name="login"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            style={{
              width: '300px',
              height: 'auto',
              backgroundColor: theme === 'dark' ? '#1E293B' : 'rgba(255, 255, 255, 0.9)', // Changed to transparent white
              color: theme === 'dark' ? '#1E293B' : '#000000',
              border: theme === 'dark' ? '1px solid #1E29ff' : '1px solid #ccc',
              borderRadius: '8px',
              padding: '20px',
            }}
          >
            <img src="/bck.png" className='w-36 mb-5' alt="Logo" />
            {apiError && (
              <div className="text-red-500 text-center mb-4">
                {apiError}
              </div>
             )}
            <Form.Item
              name="username"
              rules={[{ required: true, message: language === 'pt' ? 'Introduza o seu nome de usuário!' : 'Please enter your username!' }]}
            >
              <Input prefix={<UserOutlined />} placeholder={language === 'pt' ? "Usuário" : "Username"} onChange={e => setNome(e.target.value)} />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[
                {
                  required: true,
                  message: language === "pt" ? "Introduza a sua senha!" : "Please enter your password!",
                },
              ]}
            >
  <Input.Password
    prefix={<LockOutlined />}
    placeholder={language === "pt" ? "Senha" : "Password"}
    onChange={(e) => setSenha(e.target.value)}
  />
</Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%' }}>
                {language === 'pt' ? "Entrar" : "Login"}
              </Button>
              <Link href="/reset_password" className="text-blue-500 underline block text-center mt-2">
                {language === 'pt' ? "Recuperar senha" : "Recover password"}
              </Link>
            </Form.Item>
          </Form>
        </div>
        <div className="absolute top-4 right-4 space-x-2">
          <Select defaultValue={language} onChange={handleLanguageChange} style={{ width: 120 }} suffixIcon={<GlobalOutlined />}>
            <Select.Option value="pt">Português</Select.Option>
            <Select.Option value="en">English</Select.Option>
          </Select>
          <Button onClick={toggleTheme} icon={theme === 'light' ? <MoonOutlined /> : <SunOutlined />}>
            {theme === 'light' ? (language === 'pt' ? 'Tema Escuro' : 'Dark Theme') : (language === 'pt' ? 'Tema Claro' : 'Light Theme')}
          </Button>
        </div>
      </main>
    );
}