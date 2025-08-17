
"use client";
import React, { useState } from 'react';
import {
  Layout, Menu, Breadcrumb, Card, Typography, Avatar, Dropdown, ConfigProvider,
} from 'antd';
import {
  UserOutlined, VideoCameraOutlined, UploadOutlined, SettingOutlined, LogoutOutlined,
  FileTextOutlined, HomeOutlined, PieChartOutlined, BarChartOutlined, ProfileOutlined,
  ShoppingCartOutlined, TeamOutlined, ContainerOutlined,
} from '@ant-design/icons';
import 'antd/dist/reset.css';
import Link from 'next/link';
import Documentos from '@/components/docoments';

const { Header, Content, Footer, Sider } = Layout;
const { Title, Text } = Typography;

const menu = (
  <Menu>
    <Menu.Item key="1" icon={<SettingOutlined />}>
      Configurações
    </Menu.Item>
    <Menu.Item key="2" icon={<LogoutOutlined />}>
      Sair
    </Menu.Item>
  </Menu>
);

const 
Home = () => {
  const [collapsed] = useState(false); // Removi o colapso, pois não será mais necessário.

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
        <Header
          className="header"
          style={{
            background: '#005ea6',
            padding: '0 20px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          }}
        >
          <div className="logo" style={{ float: 'left', color: '#fff', fontSize: 24 }}>
            ERP Sistema
          </div>
          <Menu
            theme="dark"
            mode="horizontal"
            defaultSelectedKeys={['2']}
            style={{ background: 'transparent', border: 'none' }}
          >
            <Menu.Item key="1" icon={<HomeOutlined />}>
              POS
            </Menu.Item>
            <Menu.Item key="2" icon={<FileTextOutlined />}>
              ERP
            </Menu.Item>
            <Menu.Item key="3" icon={<VideoCameraOutlined />}>
              <Link href="./admin">Admin</Link>
            </Menu.Item>
            <Menu.Item key="4" icon={<UploadOutlined />}>
              Material de Suporte
            </Menu.Item>
          </Menu>
          <Dropdown overlay={menu}>
            <Avatar style={{ backgroundColor: '#66a3ff', float: 'right' }} icon={<UserOutlined />} />
          </Dropdown>
        </Header>
        <Layout>
          <Sider
            width={240} // Aumentei a largura para um layout mais espaçoso
            collapsible={false} // Removido o colapsador
            style={{
              background: '#f0f7ff',
              borderRight: '1px solid #cce4ff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              overflowY: 'auto', // Adicionado scroll vertical
              height: '100vh',
            }}
          >
            <Menu
              mode="inline"
              defaultSelectedKeys={['1']}
              style={{
                height: '100%',
                borderRight: 0,
              }}
            >
              <Menu.SubMenu
                key="sub1"
                icon={<PieChartOutlined />}
                title={<span style={{ fontWeight: 'bold' }}>ARTIGOS</span>}
              >
                <Menu.Item key="1">ARTIGO</Menu.Item>
                <Menu.Item key="2">CATEGORIA</Menu.Item>
                <Menu.Item key="3">IVA</Menu.Item>
              </Menu.SubMenu>
              <Menu.SubMenu
                key="sub5"
                icon={<PieChartOutlined />}
                title={<span style={{ fontWeight: 'bold' }}>CLIENTES</span>}
              >
                <Menu.Item key="5">FORNECEDORES</Menu.Item>
              </Menu.SubMenu>
              <Menu.SubMenu
                key="sub6"
                icon={<PieChartOutlined />}
                title={<span style={{ fontWeight: 'bold' }}>FORNECEDOR</span>}
              >
                <Menu.Item key="5">CLIENTE</Menu.Item>
              </Menu.SubMenu>
              <Menu.SubMenu
                key="sub2"
                icon={<BarChartOutlined />}
                title={<span style={{ fontWeight: 'bold' }}>OPERAÇÕES</span>}
              >
                <Menu.SubMenu key="sub2-1" title="VENDAS">
                  <Menu.Item key="8">VD</Menu.Item>
                  <Menu.Item key="9">Factura</Menu.Item>
                  <Menu.Item key="10">Guia de Marcha</Menu.Item>
                  <Menu.Item key="11">Proforma</Menu.Item>
                  <Menu.Item key="12">Guia de Remessa</Menu.Item>
                  <Menu.SubMenu key="sub2-1-1" title="ESTORNOS">
                    <Menu.Item key="13">VD</Menu.Item>
                    <Menu.Item key="14">Factura</Menu.Item>
                    <Menu.Item key="15">Guia de Marcha</Menu.Item>
                    <Menu.Item key="16">Guia de Remessa</Menu.Item>
                  </Menu.SubMenu>
                  <Menu.SubMenu key="sub2-1-2" title="RELATÓRIOS">
                    <Menu.Item key="17">Por Documentos</Menu.Item>
                    <Menu.Item key="18">Por Artigos/Serviços</Menu.Item>
                    <Menu.Item key="19">Por POS</Menu.Item>
                    <Menu.Item key="20">Por Clientes</Menu.Item>
                  </Menu.SubMenu>
                </Menu.SubMenu>

                <Menu.SubMenu key="sub2-2" title="COMPRAS">
                  <Menu.Item key="21">V/Factura</Menu.Item>
                  <Menu.Item key="22">V/VD</Menu.Item>
                  <Menu.SubMenu key="sub2-2-1" title="RELATÓRIOS">
                    <Menu.Item key="23">Por Documentos</Menu.Item>
                    <Menu.Item key="24">Por Artigos/Serviços</Menu.Item>
                    <Menu.Item key="25">Por Fornecedores</Menu.Item>
                  </Menu.SubMenu>
                  <Menu.SubMenu key="sub2-2-2" title="ESTORNOS">
                    <Menu.Item key="26">V/VD</Menu.Item>
                    <Menu.Item key="27">V/Factura</Menu.Item>
                  </Menu.SubMenu>
                </Menu.SubMenu>

                <Menu.SubMenu key="sub2-3" title="RECEBIMENTOS">
                  <Menu.Item key="28">Recibos</Menu.Item>
                  <Menu.Item key="29">Nota Crédito</Menu.Item>
                  <Menu.SubMenu key="sub2-3-1" title="ESTORNOS">
                    <Menu.Item key="30">Recibo</Menu.Item>
                    <Menu.Item key="31">Nota de Crédito</Menu.Item>
                  </Menu.SubMenu>
                </Menu.SubMenu>

                <Menu.SubMenu key="sub2-4" title="PAGAMENTOS">
                  <Menu.Item key="32">V/Recibo</Menu.Item>
                  <Menu.SubMenu key="sub2-4-1" title="ESTORNOS">
                    <Menu.Item key="33">V/Recibo</Menu.Item>
                  </Menu.SubMenu>
                </Menu.SubMenu>

                <Menu.SubMenu key="sub2-5" title="RELATÓRIOS">
                  <Menu.Item key="34">Por Factura</Menu.Item>
                  <Menu.Item key="35">Por Cliente</Menu.Item>
                  <Menu.Item key="36">Por Recibo</Menu.Item>
                  <Menu.Item key="37">Por Fornecedor</Menu.Item>
                </Menu.SubMenu>
              </Menu.SubMenu>

              <Menu.SubMenu
                key="sub3"
                icon={<ContainerOutlined />}
                title={<span style={{ fontWeight: 'bold' }}>INVENTÁRIOS</span>}
              >
                <Menu.Item key="38">Entrada</Menu.Item>
                <Menu.Item key="39">Saída</Menu.Item>
                <Menu.Item key="40">Stock Inicial</Menu.Item>
                <Menu.Item key="41">Transferências</Menu.Item>
              </Menu.SubMenu>

              <Menu.SubMenu
                key="sub4"
                icon={<ProfileOutlined />}
                title={<span style={{ fontWeight: 'bold' }}>RELATÓRIO FINANCEIRO</span>}
              >
                <Menu.Item key="42">Recebimento/pendente por cliente</Menu.Item>
                <Menu.Item key="43">Recebimento/pendente por documento</Menu.Item>
                <Menu.Item key="44">Pagamento/pendente por fornecedor</Menu.Item>
                <Menu.Item key="45">Pagamento/pendente por documento</Menu.Item>
              </Menu.SubMenu>
            </Menu>
          </Sider>
          <Layout style={{ padding: '0 24px 24px' }}>
            <Breadcrumb style={{ margin: '16px 0' }}>
              <Breadcrumb.Item>ERP</Breadcrumb.Item>
              <Breadcrumb.Item>Facturação</Breadcrumb.Item>
            </Breadcrumb>
            <Content
              style={{
                padding: 24,
                margin: 0,
                minHeight: 280,
                background: '#ffffff',
                borderRadius: 8,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }}
            >
            <Documentos/>
            </Content>
          </Layout>
        </Layout>
        <Footer style={{ textAlign: 'center', background: '#005ea6', color: '#fff' }}>
          ERP Sistema ©2024 Criado por Sua Empresa
        </Footer>
      </Layout>
    </ConfigProvider>
  );
};

export default Home;
