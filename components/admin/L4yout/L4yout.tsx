"use client";
import { Layout, Menu, Typography, ConfigProvider, notification } from 'antd';
import { FC, ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserOutlined, SettingOutlined, FileTextOutlined, TeamOutlined } from '@ant-design/icons';
import Preloader from '@/components/Preloader';

import { jwtDecode, JwtPayload } from 'jwt-decode';
import { useLogin } from '@/app/context/AuthContext';

const {Content, Sider } = Layout;
const { Title } = Typography;

interface DecodedToken extends JwtPayload {
    id: number;
    nome: string;
    isAdmin: boolean;
    isVendedor: boolean;
    isSupervisor: boolean;
    pacote: string | null;
  
}

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout: FC<AdminLayoutProps> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const { token, logout, isAuthenticated } = useLogin();
    const [initialLoading, setInitialLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
       const checkAuthentication = async () => {
           if (typeof window !== 'undefined') {
             setInitialLoading(true);
             if(!token) {
               router.push('/login');
               setInitialLoading(false);
               return
             }
               try {
                   const decodedToken = jwtDecode<DecodedToken>(token as string);
                   setUserRole(decodedToken.isAdmin ? 'admin' : decodedToken.isVendedor ? 'vendedor' : decodedToken.isSupervisor ? 'supervisor' : 'user');

               } catch (error) {
                   console.error('Erro ao decodificar token:', error);
                    notification.error({
                        message: 'Sessão expirada',
                        description: 'A sua sessão expirou, por favor volte a fazer login.',
                    });
                    logout();
                    router.push('/login');
               } finally {
                    setInitialLoading(false);
                }
           }

       }
         checkAuthentication();
    }, [router, token, logout]);

  const handleMenuClick = async (e: any) => {
    setLoading(true);
    try {
      await router.push(e.key);
    } finally {
      setLoading(false);
    }
  };


  const menu = (
    <Menu
      items={[
        {
          key: 'profile',
          label: 'Perfil',
          onClick: () => router.push('/admin/profile'),
        },
        {
          key: 'logout',
          label: 'Sair',
          onClick: () => {
              logout();
              router.push('/login');
          },
        },
      ]}
    />
  );

  if (initialLoading) {
      return (
          <ConfigProvider
              theme={{
                token: {
                    colorPrimary: '#005ea6',
                    colorBgContainer: '#f0f7ff',
                    colorBorder: '#cce4ff',
                    colorText: '#002766',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  },
                }}
                >
                <Preloader />
           </ConfigProvider>
      )
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#005ea6',
          colorBgContainer: '#f0f7ff',
          colorBorder: '#cce4ff',
          colorText: '#002766',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
        },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          width={250}
          style={{
            background: '#005ea6',
            color: '#fff',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        >
          <div className="logo" style={{ padding: '16px', color: '#fff', fontSize: '18px', fontWeight: 'bold' }}>
            Admin Dashboard
          </div>
          <Menu
            theme="dark"
            mode="inline"
            defaultSelectedKeys={['/admin']}
            items={[
                ...(userRole === 'admin' ? [
                    { key: '/Faturacao', icon: <TeamOutlined />, label: 'Faturação' },
                    { key: '/admin/users', icon: <UserOutlined />, label: 'Gerir Utilizadores' },
                    { key: '/pos', icon: <FileTextOutlined />, label: 'Configuração POS' },
                    { key: '/stock', icon: <SettingOutlined />, label: 'Stock' },
                    { key: '/admin/company', icon: <SettingOutlined />, label: 'Configurações da Empresa' },
                ]: [
                    { key: '/pos', icon: <FileTextOutlined />, label: 'POS' },
                ])
            ]}
            onClick={handleMenuClick}
            style={{
              background: '#005ea6',
              color: '#fff',
              borderRight: 'none',
            }}
          />
        </Sider>
        <Layout style={{ padding: '0 24px', background: '#f0f7ff' }}>



          <Content style={{ padding: '24px 0 ', margin: 0, background: '#fff' }}>
            {loading ? <Preloader /> : children} {/* Show Preloader during loading */}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default AdminLayout;