"use client"
import React, { useState, useEffect, useRef } from 'react';
import { Table, Space, Input, Card, Statistic, Row, Col, Tag, Drawer, Descriptions, Button, message, Tabs, Select, Checkbox } from 'antd';
import InventarioLayout from '../page';
import { decode } from 'jsonwebtoken';
import { CheckboxChangeEvent } from 'antd/es/checkbox';
import { DecodedToken, InventoryItem } from './inventory.types';
import { exportToExcel, exportToPDF } from './export';
import { handlePrint } from './print.utils';
import InvPage from './inv';

// Define um tipo para os tipos de movimentação
type MovimentacaoType = 'entrada' | 'saida' | 'transferencia' | null;

const InventoryPage: React.FC = () => {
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
      console.log(token)
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin===false) {
          console.log(decodedUser)
          setUserId(decodedUser.id);
          setCompanyId(decodedUser.empresa_id);
          console.log(decodedUser.empresa.id)
          return;
        }
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          console.log("dados", companyDataJson)
          console.log(companyDataJson)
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
    console.log(companyId)
    if (companyId) {
      const fetchInventoryData = async () => {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/articlesbyuser/${companyId}`, {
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
          console.log(data)
          setInventoryData(data);

          // Extract the list of warehouses
          const uniqueWarehouses = Array.from(new Set(data.map((item: InventoryItem) => item.codigo_armazem).filter(Boolean))) as string[];
          setWarehouses(uniqueWarehouses);

        } catch (error) {
          console.error('Erro ao buscar inventário:', error);
        }
      };

      fetchInventoryData();
    }
  }, [companyId]);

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
    { title: 'Preço Compra', dataIndex: 'preco_compra', key: 'preco_compra',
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
    <InventarioLayout>
       <InvPage/>
    </InventarioLayout>
  );
};

export default InventoryPage;