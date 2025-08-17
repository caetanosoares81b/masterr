"use client"
import React, { useState, useEffect } from 'react';
import { Table, Space, Input, Card, Statistic, Row, Col, Tag, Drawer, Descriptions, Button, message, Tabs } from 'antd';

import { jwtDecode } from 'jwt-decode';
import InventarioLayout from '@/app/erp/inventarios/page';
import { decode } from 'jsonwebtoken';

interface InventoryItem {
  id: string;
  codigo: string;
  descricao: string;
  preco_venda: number;
  preco_compra: number;
  tipo_artigo: string;
  codigo_armazem: string;
  medida: string;
  codigo_familia: string;
  codigo_subfamilia: string;
  estoque_reposicao: number;
  estoque_minimo: number;
  estoque_maximo: number;
  id_usuario: string;
  id_empresa: string;
  data_lote: string;
  descricao_lote: string;
  foto: string;
  created_at: string;
  updated_at: string;
  status: boolean | number | null; // Update the type to accept boolean, number, or null
}

interface DecodedToken {
  plano: any;
  id: string;
  empresa_id: string;
}

const InventoryPage: React.FC = () => {
  const [inventoryData, setInventoryData] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>(''); 
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isDrawerVisible, setIsDrawerVisible] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [lowStockDrawerVisible, setLowStockDrawerVisible] = useState<boolean>(false); // Novo estado para exibir o Drawer de baixo estoque
  const [locationsDrawerVisible, setLocationsDrawerVisible] = useState<boolean>(false); // Novo estado para exibir o Drawer de localizações

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedToken = jwtDecode<DecodedToken>(token);
        setUserId(decodedToken.id || null);
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

 useEffect(() => {
    const token = localStorage.getItem("user");
    
    if (token ) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          console.log(decodedUser)
       
          setUserId(decodedUser.id);
          console.log(decodedUser);
          setCompanyId(decodedUser.empresa_id);
       

        
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }


  }, []);



      useEffect(() => {
            const token = localStorage.getItem("user");
             const companyData = localStorage.getItem("companyData");
            if (token ) {
              try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
                if (!decodedUser.plano) {
      
                  setUserId(decodedUser.id);
                  console.log(decodedUser);
                  setCompanyId(decodedUser.empresa_id);
                  return;
                
                }
                if(companyData){
                  
                  const companyDataJson = JSON.parse(companyData);
                  console.log("dados",companyDataJson)
                  console.log(companyDataJson)
      
                  setCompanyId(companyDataJson.id);
                  setUserId(companyDataJson.id);
                  return;
                }
                
              } catch (error) {
                console.error("Erro ao decodificar o token:", error);
              }
            }
        
        
          }, []);

  useEffect(() => {
    if (companyId) {
      const fetchInventoryData = async () => {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${companyId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('user')}`,
            },
          });

          if (!response.ok) {
            throw new Error('Erro ao buscar dados de inventário');
          }

          const data = await response.json();
          console.log(data)
          setInventoryData(data); 
        } catch (error) {
          console.error('Erro ao buscar inventário:', error);
        }
      };

      fetchInventoryData();
    }
  }, [companyId]);

  console.log(inventoryData)
  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handleRowClick = (record: InventoryItem) => {
    setSelectedItem(record);
    setIsDrawerVisible(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerVisible(false);
    setSelectedItem(null);
  };

  const handleAnullItem = () => {
    if (selectedItem) {
      setInventoryData((prevData) =>
        prevData.map((item) =>
          item.id === selectedItem.id ? { ...item, status: false } : item
        )
      );
      message.success(`Item "${selectedItem.descricao}" foi desativado com sucesso!`);
      handleDrawerClose();
    }
  };

  const handleReactivateItem = (id: string) => {
    if (id) {
      setInventoryData((prevData) =>
        prevData.map((item) =>
          item.id === id ? { ...item, status: 1 } : item
        )
      );
      message.success('Item reativado com sucesso!');
    }
  };

  const lowStockItems = inventoryData.filter(item => item.status && item.estoque_minimo > item.estoque_reposicao);

  const totalItems = inventoryData
    .filter((item) => item.status === null || item.status === 1) 
    .reduce((acc, item) => acc + (item.estoque_reposicao || 0), 0);

  const lowStockItemsCount = inventoryData.filter(
    (item) =>
      (item.status === null || item.status === 1) &&
      (item.estoque_reposicao || 0) < (item.estoque_minimo || 0)
  ).length;

  const locations = Array.from(
    new Set(
      inventoryData
        .filter((item) => (item.status === null || item.status === 1) && item.codigo_armazem)
        .map((item) => item.codigo_armazem)
    )
  );

  const columns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao' },
    { title: 'Preço Venda', dataIndex: 'preco_venda', key: 'preco_venda' },
    { title: 'Preço Compra', dataIndex: 'preco_compra', key: 'preco_compra' },
    { title: 'Armazém', dataIndex: 'codigo_armazem', key: 'codigo_armazem' },
    { title: 'Estoque Reposição', dataIndex: 'estoque_reposicao', key: 'estoque_reposicao' },
    { 
      title: 'Status', 
      key: 'status', 
      render: (_text: any, record: InventoryItem) => (
        <Tag color={record.status === null || record.status === 1 ? 'green' : 'volcano'}>
          {record.status === null || record.status === 1 ? 'Ativado' : 'Desativado'}
        </Tag>
      )
    }
  ];

  const deactivatedColumns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao' },
    { title: 'Status', key: 'status', render: () => <Tag color="volcano">Desativado</Tag> },
  ];

  return (
    <div>
      <h1 style={{ textAlign: 'center', marginBottom: 24 }}>Gestão de Inventário</h1>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic title="Total de Itens em Estoque" value={totalItems} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            {/* Envolva a Statistic em um div para adicionar o onClick */}
            <div onClick={() => setLowStockDrawerVisible(true)}>
              <Statistic 
                title="Itens com Baixo Estoque" 
                value={lowStockItemsCount} 
                valueStyle={{ color: '#cf1322' }} 
              />
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            {/* Envolva a Statistic em um div para adicionar o onClick */}
            <div onClick={() => setLocationsDrawerVisible(true)}>
              <Statistic 
                title="Total de Localizações" 
                value={locations.length} 
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Space style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Input.Search
          placeholder="Pesquisar produtos ou código"
          allowClear
          onSearch={handleSearch}
          style={{ width: 300 }}
        />
      </Space>

      <Tabs defaultActiveKey="1">
        <Tabs.TabPane tab="Itens Ativos" key="1">
          <Table
            columns={columns}
            dataSource={inventoryData.filter((item) => item.status === null)}
            pagination={{ pageSize: 5 }}
            rowClassName={(record) => (record.estoque_reposicao < record.estoque_minimo ? 'low-stock-row' : '')}
            onRow={(record) => ({
              onClick: () => handleRowClick(record),
            })}
          />
        </Tabs.TabPane>

        <Tabs.TabPane tab="Itens Desativados" key="2">
          <Table
            columns={deactivatedColumns}
            dataSource={inventoryData.filter((item) => item.status === false)}
            pagination={{ pageSize: 5 }}
            rowClassName="deactivated-row"
            onRow={(record) => ({
              onClick: () => handleRowClick(record),
            })}
          />
        </Tabs.TabPane>
      </Tabs>

      <Drawer
        title="Itens com Baixo Estoque"
        placement="right"
        onClose={() => setLowStockDrawerVisible(false)}
        visible={lowStockDrawerVisible}
        width={400}
      >
        <Table
          columns={columns}
          dataSource={lowStockItems}  // Lista de itens com baixo estoque
          pagination={{ pageSize: 5 }}
        />
      </Drawer>

      <Drawer
        title="Localizações"
        placement="right"
        onClose={() => setLocationsDrawerVisible(false)}
        visible={locationsDrawerVisible}
        width={400}
      >
        <Table
          columns={[{ title: 'Localização', dataIndex: 'codigo_armazem', key: 'codigo_armazem' }]}
          dataSource={locations.map(location => ({ codigo_armazem: location }))}
          pagination={{ pageSize: 5 }}
        />
      </Drawer>

      <Drawer
        title="Detalhes do Produto"
        placement="right"
        onClose={handleDrawerClose}
        visible={isDrawerVisible}
        width={400}
      >
        {selectedItem && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Código">{selectedItem.codigo}</Descriptions.Item>
            <Descriptions.Item label="Descrição">{selectedItem.descricao}</Descriptions.Item>
            <Descriptions.Item label="Preço Venda">{selectedItem.preco_venda}</Descriptions.Item>
            <Descriptions.Item label="Preço Compra">{selectedItem.preco_compra}</Descriptions.Item>
            <Descriptions.Item label="Estoque">{selectedItem.estoque_reposicao}</Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={selectedItem.status === 1 ? 'green' : 'volcano'}>
                {selectedItem.status === 1 ? 'Ativado' : 'Desativado'}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
        {selectedItem && selectedItem.status === 1 && (
          <Button onClick={handleAnullItem} type="primary">Desativar</Button>
        )}
        {selectedItem && selectedItem.status === false && (
          <Button onClick={() => handleReactivateItem(selectedItem.id)} type="primary">Reativar</Button>
        )}
      </Drawer>
      </div>
  );
};

export default InventoryPage;
