import React from 'react';
import { Layout, Menu } from 'antd';
import { HomeOutlined, ArrowUpOutlined, ArrowDownOutlined, BarChartOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';

const { Header } = Layout;

const ErpLayout: React.FC = ({ children }:any) => {
  const router = useRouter();
  const { pathname } = router;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff' }}>
        <Menu mode="horizontal" selectedKeys={[pathname]}>
          <Menu.Item key="/inventory" icon={<HomeOutlined />} onClick={() => router.push('/inventory')}>
            Gestão de Inventário
          </Menu.Item>
          <Menu.Item key="/movimentacao" icon={<ArrowUpOutlined />} onClick={() => router.push('/movimentacao')}>
            Registrar Movimentação
          </Menu.Item>
          <Menu.Item key="/ajustes" icon={<ArrowDownOutlined />} onClick={() => router.push('/ajustes')}>
            Ajustes de Estoque
          </Menu.Item>
          <Menu.Item key="/relatorios" icon={<BarChartOutlined />} onClick={() => router.push('/relatorios')}>
            Relatórios
          </Menu.Item>
        </Menu>
      </Header>
      <Layout style={{ padding: '0 24px 24px' }}>
        <Layout.Content
          style={{
            padding: 24,
            margin: 0,
            minHeight: 280,
            background: '#fff',
            borderRadius: '0',
          }}
        >
          {children}
        </Layout.Content>
      </Layout>
    </Layout>
  );
};

export default ErpLayout;
