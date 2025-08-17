"use client"
import React, { useState, useEffect, useRef } from 'react';
import { Table, Space, Input, Card, Statistic, Row, Col, Tag, Drawer, Descriptions, Button, message, Tabs, Select, Checkbox } from 'antd';
import InventarioLayout from '../page';
import { decode } from 'jsonwebtoken';
import { CheckboxChangeEvent } from 'antd/es/checkbox';
import { DecodedToken, InventoryItem } from './inventory.types';
import { exportToExcel, exportToPDF } from './export';
import { handlePrint } from './print.utils';


type MovimentacaoType = 'entrada' | 'saida' | 'transferencia' | null;

const InvPage: React.FC = () => {
  const [inventoryData, setInventoryData] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isDrawerVisible, setIsDrawerVisible] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [lowStockDrawerVisible, setLowStockDrawerVisible] = useState<boolean>(false);
  const [locationsDrawerVisible, setLocationsDrawerVisible] = useState<boolean>(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string | null>(null);
  const [warehouses, setWarehouses] = useState<string[]>([]);
  const componentRef = useRef<HTMLDivElement>(null);
  const [printOrdered, setPrintOrdered] = useState<boolean>(false);
  const [selectedMovimentacaoType, setSelectedMovimentacaoType] = useState<MovimentacaoType>(null); // Estado para o tipo de movimentação selecionado

  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin === false) {
          console.log("Decoded user:", decodedUser);
          setUserId(decodedUser.id);
          // Use decodedUser.empresa.id se existir ou senão decodedUser.empresa_id
          const compId = decodedUser.empresa?.id || decodedUser.empresa_id;
          setCompanyId(compId);
          console.log("Company ID:", compId);
          return;
        }
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          console.log("Dados da empresa:", companyDataJson);
          setUserId(null);
          setCompanyId(companyDataJson.id);
          return;
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (companyId) {
      fetchInventoryData();
    }
  }, [companyId]);

  useEffect(() => {
    console.log('Estado atualizado do inventoryData:', inventoryData);
  }, [inventoryData]);

  const fetchInventoryData = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${companyId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('user') || ''}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar dados de inventário');
      }

      const data = await response.json();

      setInventoryData(data);
      console.log('Dados brutos recebidos:', data);
    } catch (error) {
      console.error('Erro ao buscar inventário:', error);
    }
  };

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
  const handleWarehouseChange = (value: string | null) => {
    setSelectedWarehouse(value);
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

  // Função auxiliar para verificar se o item está ativo
  const isActive = (item: InventoryItem) => true;

  // Atualize os filtros e cálculos usando a função isActive
  const lowStockItems = inventoryData.filter(
    (item) => isActive(item) && (item.estoque_reposicao || 0) < (item.estoque_minimo || 0)
  );

  const totalItems = inventoryData
    .filter(isActive)
    .reduce((acc, item) => acc + (item.estoque_reposicao || 0), 0);

  const lowStockItemsCount = inventoryData.filter(
    (item) => isActive(item) && (item.estoque_reposicao || 0) < (item.estoque_minimo || 0)
  ).length;

  const locations = Array.from(
    new Set(
      inventoryData
        .filter((item) => isActive(item) && item.codigo_armazem)
        .map((item) => item.codigo_armazem)
    )
  );

  const columns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao' },
    { title: 'Preço Venda', dataIndex: 'preco_venda', key: 'preco_venda' },
    { title: 'Preço Compra', dataIndex: 'preco_compra',
      render: (text: string | null) => text === null ? 'N/A' : text
     },
    { title: 'Armazém', dataIndex: 'codigo_armazem', key: 'codigo_armazem',
      render: (text: string | null) => text === null ? 'N/A' : text
     },
    {
      title: 'Estoque Actual',
      dataIndex: 'estoque_reposicao',
      key: 'estoque_reposicao',
      render: (text: number | null) => text === null ? 'N/A' : text
    },
    {
      title: 'Status',
      key: 'status',
      render: (_text: any, record: InventoryItem) => (
       {/*} <Tag color={record.status === null || record.status === 1 ? 'green' : 'volcano'}>
          {record.status === null || record.status === 1 ? 'Ativado' : 'Desativado'}
        </Tag>*/}
      )
    }
  ]; 

  const deactivatedColumns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao' },
   /* { title: 'Status', key: 'status', render: () => <Tag color="volcano">Desativado</Tag> },*/
  ];

  const filteredInventoryData = inventoryData.filter(item => {
    const searchTermLower = searchTerm.toLowerCase();
    const matchesSearch =
      item.codigo.toLowerCase().includes(searchTermLower) ||
      item.descricao.toLowerCase().includes(searchTermLower);

    const matchesWarehouse = selectedWarehouse ? item.codigo_armazem === selectedWarehouse : true;

    let matchesMovimentacaoType = true; // Assume que corresponde se nenhum tipo for selecionado

    if (selectedMovimentacaoType) {
      matchesMovimentacaoType = item.movimentacoes && item.movimentacoes.some((mov: { tipo: string; }) => mov.tipo === selectedMovimentacaoType);
    }

    return matchesSearch && matchesWarehouse && matchesMovimentacaoType;
  });

  const prepareExportData = () => {
    let dataToExport = filteredInventoryData;

    if (printOrdered) {
      const groupedByWarehouse: { [key: string]: InventoryItem[] } = {};

      dataToExport.forEach(item => {
        const warehouse = item.codigo_armazem || 'Sem Armazém'; // Handle items without a warehouse
        if (!groupedByWarehouse[warehouse]) {
          groupedByWarehouse[warehouse] = [];
        }
        groupedByWarehouse[warehouse].push(item);
      });

      // Convert grouped data to a flat array for export
      const exportData: any[] = [];
      for (const warehouse in groupedByWarehouse) {
        exportData.push({ Armazém: warehouse }); // Add warehouse as a header
        groupedByWarehouse[warehouse].forEach(item => {
          exportData.push({
            Código: item.codigo,
            Descrição: item.descricao,
            'Preço Venda': item.preco_venda,
            'Preço Compra': item.preco_compra,
            'Estoque Actual': item.estoque_reposicao,
            Status: item.status === null || item.status === 1 ? 'Ativado' : 'Desativado'
          });
        });
      }
      return exportData;
    } else {
      // No ordering, just return the filtered data
      return dataToExport.map(item => ({
        Código: item.codigo,
        Descrição: item.descricao,
        'Preço Venda': item.preco_venda,
        'Preço Compra': item.preco_compra,
        Armazém: item.codigo_armazem,
        'Estoque Actual': item.estoque_reposicao,
        Status: item.status === null || item.status === 1 ? 'Ativado' : 'Desativado'
      }));
    }
  };

  const handleExportToExcel = () => {
    const dataToExport = prepareExportData();
    exportToExcel(dataToExport, "inventory.xlsx");
  };

  const handleExportToPDF = () => {
    const dataToExport = prepareExportData();
    exportToPDF(dataToExport, "inventory.pdf", "Inventory Data");
  };

  const preparePrintData = () => {
    let dataToPrint = filteredInventoryData;

    if (printOrdered) {
      const groupedByWarehouse: { [key: string]: InventoryItem[] } = {};

      dataToPrint.forEach(item => {
        const warehouse = item.codigo_armazem || 'Sem Armazém'; // Handle items without a warehouse
        if (!groupedByWarehouse[warehouse]) {
          groupedByWarehouse[warehouse] = [];
        }
        groupedByWarehouse[warehouse].push(item);
      });
      return groupedByWarehouse;
    } else {
      return { 'Todos os Artigos': dataToPrint }; // Wrap all in a single group for unordered printing
    }
  };

  const handlePrintData = () => {
    const printData = preparePrintData();
    handlePrint(printData);
  };

  const handlePrintOrderedChange = (e: CheckboxChangeEvent) => {
    setPrintOrdered(e.target.checked);
  };

  const handleMovimentacaoTypeChange = (value: MovimentacaoType) => {
    setSelectedMovimentacaoType(value);
  };

  return (
    <>
      <h1 style={{ textAlign: 'center', marginBottom: 24 }}></h1>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic title="Total de Itens em Estoque" value={inventoryData.length === 0 ? 0 : totalItems} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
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
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <Input.Search
            placeholder="Pesquisar produtos ou código"
            allowClear
            onSearch={handleSearch}
            style={{ width: 300 }}
          />
           <Select
              placeholder="Filtrar por Armazém"
              allowClear
              style={{ width: 200 }}
              onChange={handleWarehouseChange}
              options={[{ label: 'Todos', value: null }, ...warehouses.map(w => ({ label: w, value: w }))]}
            />
            <Select
              placeholder="Filtrar por Movimentação"
              allowClear
              style={{ width: 150 }}
              onChange={handleMovimentacaoTypeChange}
              options={[
                { label: 'Todos', value: null },
                { label: 'Entrada', value: 'entrada' },
                { label: 'Saída', value: 'saida' },
                { label: 'Transferência', value: 'transferencia' }, // Added
              ]}
            />
          <Checkbox onChange={handlePrintOrderedChange}>Imprimir Ordenado por Armazém</Checkbox>
          <Button type="primary" onClick={handlePrintData}>Imprimir</Button>
        </div>
        <div className=' hidden'>
          <Button type="primary" onClick={handleExportToExcel}>
            Export to Excel
          </Button>
          <Button style={{ marginLeft: 8 }} type="primary" onClick={handleExportToPDF}>
            Export to PDF
          </Button>
        </div>
      </Space>

      {inventoryData.length === 0 ? (
        <p>Sem dados de inventário disponíveis.</p>
      ) : (
        <Tabs defaultActiveKey="1">
          <Tabs.TabPane tab="Itens Ativos" key="1">
            <Table
              columns={columns}
              dataSource={filteredInventoryData.filter(isActive)}  // com isActive sempre true, todos serão exibidos.
              pagination={{ pageSize: 5 }}
              rowClassName={(record) =>
                (record.estoque_reposicao || 0) < (record.estoque_minimo || 0) ? 'low-stock-row' : ''
              }
              onRow={(record) => ({
                onClick: () => handleRowClick(record),
              })}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="Itens Desativados" key="2">
            <Table
              columns={deactivatedColumns}
              dataSource={filteredInventoryData.filter((item) => item.status === false)}
              pagination={{ pageSize: 5 }}
              rowClassName="deactivated-row"
              onRow={(record) => ({
                onClick: () => handleRowClick(record),
              })}
            />
          </Tabs.TabPane>
        </Tabs>
      )}

      <Drawer
        title="Itens com Baixo Estoque"
        placement="right"
        onClose={() => setLowStockDrawerVisible(false)}
        visible={lowStockDrawerVisible}
        width={400}
      >
        <Table
          columns={columns}
          dataSource={lowStockItems}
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
           {/* <Descriptions.Item label="Status">
              <Tag color={selectedItem.status === 1 ? 'green' : 'volcano'}>
                {selectedItem.status === 1 ? 'Ativado' : 'Desativado'}
              </Tag>
            </Descriptions.Item>*/}
          </Descriptions>
        )}
        {selectedItem && selectedItem.status === 1 && (
          <Button onClick={handleAnullItem} type="primary">Desativar</Button>
        )}
        {selectedItem && selectedItem.status === false && (
          <Button onClick={() => handleReactivateItem(selectedItem.id)} type="primary">Reativar</Button>
        )}
      </Drawer>
    </>
  );
};

export default InvPage;