"use client";

import React, { ReactNode } from 'react';
import { Layout, Menu, Input, Button, Breadcrumb, Select } from 'antd';
import {
    SearchOutlined,
    LoginOutlined,
    ShopOutlined,
    CalculatorOutlined,
    StockOutlined,
    UserOutlined,
    ShoppingOutlined,
    DollarOutlined,
    FileOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import Image from 'next/image';

const { Header, Content, Sider, Footer } = Layout;
const { Search } = Input;
const { Option } = Select;


const CabecalhoDocumentacao: React.FC = () => {
    return (
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
            <h1 style={{ fontSize: "3em", fontWeight: 600, margin: 0 }}>Documentação</h1>
            <p style={{ margin: 0 }}>Como podemos te ajudar?</p>
            <div style={{ display: "flex", justifyContent: "center", marginTop: "15px" }}>
                <Select
                    defaultValue="all"
                    style={{ width: 120, marginRight: "10px" }}
                >
                    <Option value="all">Todos os Docs</Option>
                    <Option value="core">ERP Core</Option>
                    <Option value="modules">Módulos</Option>
                </Select>
                <Search
                    placeholder="Buscar um tópico ou pergunta..."
                    onSearch={(value) => console.log('buscando por:', value)}
                    style={{ width: 350 }}
                    prefix={<SearchOutlined />}
                />
            </div>
        </div>
    );
};


interface LayoutDocumentacaoProps {
    children: ReactNode;
}

const LayoutDocumentacao: React.FC<LayoutDocumentacaoProps> = ({ children }) => {
    const router = useRouter();
    const packData = {
        pacote: "Pro",
        plano: { nome: "Pro" }
    }

    const getOperacoesMenuItems = () => {
        return [
            { key: "/erp/operacoes/vendas", icon: <DollarOutlined />, label: "Vendas" },
            { key: "/erp/operacoes/compras", icon: <ShoppingOutlined />, label: "Compras" },
        ];
    };
    
    const menuItems = [
        {
            key: "artigos",
            icon: <ShopOutlined />,
            label: "Artigos",
            children: [
                { key: "/erp/artigos", icon: <ShopOutlined />, label: "Artigos Gerais" },
                { key: "/erp/artigos/iva", icon: <CalculatorOutlined />, label: "IVA" },
                { key: "/erp/artigos/armazem", icon: <StockOutlined />, label: "Armazém" },
                { key: "/erp/artigos/familia", icon: <ShopOutlined />, label: "Família" },
                { key: "/erp/artigos/sub-familia", icon: <ShopOutlined />, label: "Sub-família" },
            ],
        },
        { key: "/erp/clientes", icon: <UserOutlined />, label: "Clientes" },
        { key: "/erp/fornecedores", icon: <ShoppingOutlined />, label: "Fornecedores" },
        { key: "/erp/colaboradores", icon: <ShopOutlined />, label: "Colaboradores" },
        {
            key: "operacoes",
            icon: <DollarOutlined />,
            label: "Operações",
            children: getOperacoesMenuItems(),
        },
        ...(packData?.pacote?.toLowerCase() !== "base" && packData?.plano?.nome?.toLowerCase() !== "base" ? [
            { key: "/erp/relatorios", icon: <FileOutlined />, label: "Relatório Financeiro" }
        ] : [])
    ];



    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Header style={{ background: 'white', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link href="/" style={{ color: "#000", fontSize: "25px", fontWeight: 500, textDecoration: "none" }}>
                    cs ERP SaaS
                </Link>
                <div style={{ display: "flex", alignItems: "center" }}>
                    <Menu
                        mode="horizontal"
                        style={{ backgroundColor: 'transparent', border: 'none', marginRight: "15px" }}
                    >
                        <Menu.Item key="products">Produtos</Menu.Item>
                        <Menu.Item key="extensions">Extensões</Menu.Item>
                        <Menu.Item key="pricing">Preços</Menu.Item>
                        <Menu.Item key="blog">Blog</Menu.Item>
                        <Menu.Item key="help">Ajuda</Menu.Item>
                    </Menu>
                  
                    <Button type="primary" icon={<LoginOutlined />} >
                        Entrar
                    </Button>
                </div>
            </Header>
            <Layout>
                <Sider
                    width={250}
                    style={{ background: 'white', padding: '20px' }}
                >
                    <Menu
                        mode="inline"
                        defaultOpenKeys={['artigos']}
                        style={{ borderRight: 'none' }}
                        items={menuItems}
                    />
                </Sider>
                <Layout style={{ padding: '0 24px 24px' }}>
                    <Breadcrumb className="ant-breadcrumb" style={{ margin: '24px 0' }}>
                    </Breadcrumb>
                    <Content
                        style={{
                            background: 'white',
                            padding: 24,
                            margin: 0,
                        }}
                    >
                        {children}
                    </Content>
                </Layout>
            </Layout>
            <Footer style={{ textAlign: 'center' }}>
                cs ERP SaaS ©{new Date().getFullYear()} Criado por [Your Company Name]
            </Footer>
        </Layout>
    );
};



const PaginaInstalacaoBasica: React.FC = () => {
    return (
        <>
            <Breadcrumb className="ant-breadcrumb">
                <Breadcrumb.Item>Início</Breadcrumb.Item>
                <Breadcrumb.Item>Docs</Breadcrumb.Item>
                <Breadcrumb.Item>ERP Core</Breadcrumb.Item>
                <Breadcrumb.Item>Instalação Básica</Breadcrumb.Item>
            </Breadcrumb>
            <CabecalhoDocumentacao />

            <div style={{ fontSize: "1.2em" }}>
                <h2>Instalação Básica</h2>
                <p>Instalar o cs ERP SaaS em qualquer site WordPress não é uma tarefa difícil. Assim como outros plugins no ecossistema WordPress, o cs ERP SaaS também vem com uma configuração fácil e simples.</p>
                <p>Então, vamos ver como você pode instalar o cs ERP SaaS em seu site WordPress e configurá-lo facilmente.</p>

                <h3>Como Instalar o cs ERP SaaS do WordPress.org</h3>
                <p>Você já deve saber que qualquer plugin hospedado no WordPress.org está disponível para download e instalação diretamente do painel de administração do WordPress. Você não precisa baixar o plugin manualmente e fazer o upload do arquivo .zip. Siga os passos abaixo:-</p>
                <ul>
                    <li>Vá para <b>Painel do WP</b> <b>Adicionar novo</b>. Agora procure por ‘cs ERP SaaS’ na barra de pesquisa à direita. Clique em <b>Instalar</b></li>
                </ul>
                 <Image src="/docs-image.png" alt="imagem de docs" width="1000" height="300" style={{ margin: "20px 0", width: "100%", objectFit: "cover" }} />
                <ul>
                    <li>Finalmente, clique no botão <b>Ativar</b>.</li>
                </ul>

                <h3>Como saberei que o cs ERP SaaS está pronto?</h3>
                <p>Se você estiver instalando o cs ERP SaaS pela primeira vez, você verá um <b>Assistente de Configuração Fácil</b> logo após ativar o cs ERP SaaS.</p>
                <p>Você também pode verificar a barra lateral do seu painel de administração do WP, você verá vários novos menus intitulados Configurações do ERP, HRM e CRM.</p>

                <h3>Como Instalar o cs ERP SaaS do Github.com (Para Desenvolvedores)</h3>
                <p>Se você é um desenvolvedor ou quer ter a versão mais recente diretamente do repositório de desenvolvimento, você pode baixar e usar o plugin do github</p>
                <p>Nosso repositório de organização é <a href="https://github.com/wp-erp/">https://github.com/wp-erp/</a></p>
                <p>Então você encontrará todos os plugins e add-ons gratuitos para nossa solução ERP lá.</p>
                <h4>Passo 1</h4>
                <p>Você precisará ter as seguintes ferramentas para poder usar o plugin do Github- </p>
            </div>
        </>
    );
};


const PaginaInicial: React.FC = () => {
    return (
        <PaginaInstalacaoBasica />
    );
}


const App: React.FC = () => {
    return (
        <LayoutDocumentacao>
            <PaginaInicial />
        </LayoutDocumentacao>
    );
};


export default App;