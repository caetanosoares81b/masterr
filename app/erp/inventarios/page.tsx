'use client';

import React, { useState } from 'react';
import { Layout, Menu, Spin } from 'antd';
import { HomeOutlined, ArrowUpOutlined, ArrowDownOutlined, BarChartOutlined } from '@ant-design/icons';
import { usePathname, useRouter } from 'next/navigation';
import ErpLayout from '@/components/admin/erpl4tout';

const { Header } = Layout;

const InventarioLayout = ({ children }: any) => {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(false); 
  const handleNavigation = async (path: string) => {
    setLoading(true); 
    try {
      await router.push(path);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErpLayout>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{ background: '#fff' }}>
          <Menu mode="horizontal" selectedKeys={[pathname]} style={{ lineHeight: '64px' }}>
            <Menu.Item
              key="/erp/inventarios/inventario"
              icon={<HomeOutlined />}
              onClick={() => handleNavigation('/erp/inventarios/inventario')}
            >
              Gestão de Inventário
            </Menu.Item>
            <Menu.Item
              key="/erp/inventarios/movimentacao"
              icon={<ArrowUpOutlined />}
              onClick={() => handleNavigation('/erp/inventarios/movimentacao')}
            >
              Registrar Movimentação
            </Menu.Item>
            <Menu.Item
              key="/erp/inventarios/ajustes"
              icon={<ArrowDownOutlined />}
              onClick={() => handleNavigation('/erp/inventarios/ajustes')}
            >
              Ajustes de Estoque
            </Menu.Item>
         
          </Menu>
        </Header>
        <Layout style={{ padding: '0 24px 24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
              <Spin size="large" />
            </div>
          ) : (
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
          )}
        </Layout>
      </Layout>
    </ErpLayout>
  );
};

export default InventarioLayout;
