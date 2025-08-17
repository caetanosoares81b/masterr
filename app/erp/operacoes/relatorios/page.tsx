"use client";

import { useState } from "react";
import { Tabs, Table, Badge, Space, Input, DatePicker, Select, Button } from "antd";
import { DollarCircleOutlined, ShoppingOutlined, WalletOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";
import Vendas from "./components/vendas";
import ErpLayout from "@/components/admin/erpl4tout";
import RelatorioCompra from "./components/relatoriodecompra";
import Despesas from "./components/dispesas";
import RelatorioRecebimentos from "./components/recebimentos";

import PagamentoRelatorio from "./components/pagamentos";
import InventoryPage from "../../inventarios/inventario/page";
import InvPage from "../../inventarios/inventario/inv";
import History from "./components/history";

const { RangePicker } = DatePicker;

// Estrutura para dados fictícios (vendas, compras, despesas)
const salesData = [
  { id: 1, nome: "Cliente A", emission_date: "2025-01-01", total: "5000", forma_pagamento: "Cartão" },
  // Adicione mais dados de vendas aqui
];

const purchasesData = [
  { id: 1, fornecedor: "Fornecedor A", data_compra: "2025-01-02", valor: "3000", metodo_pagamento: "Transferência" },
  // Adicione mais dados de compras aqui
];

const expensesData = [
  { id: 1, descricao: "Aluguel", data: "2025-01-03", valor: "2000", categoria: "Fixo" },
  // Adicione mais dados de despesas aqui
];

// Componentes de relatórios
const SalesReport = () => {
  const [filteredSales, setFilteredSales] = useState(salesData);

  const columns: ColumnsType<any> = [
    { title: "Cliente", dataIndex: "nome", key: "nome" },
    { title: "Data de Emissão", dataIndex: "emission_date", key: "emission_date" },
    { title: "Total", dataIndex: "total", key: "total" },
    { title: "Forma de Pagamento", dataIndex: "forma_pagamento", key: "forma_pagamento" },
  ];

  return <Table dataSource={filteredSales} columns={columns} rowKey="id" pagination={{ pageSize: 5 }} />;
};

const PurchasesReport = () => {
  const [filteredPurchases, setFilteredPurchases] = useState(purchasesData);

  const columns: ColumnsType<any> = [
    { title: "Fornecedor", dataIndex: "fornecedor", key: "fornecedor" },
    { title: "Data de Compra", dataIndex: "data_compra", key: "data_compra" },
    { title: "Valor", dataIndex: "valor", key: "valor" },
    { title: "Método de Pagamento", dataIndex: "metodo_pagamento", key: "metodo_pagamento" },
  ];

  return <Table dataSource={filteredPurchases} columns={columns} rowKey="id" pagination={{ pageSize: 5 }} />;
};

const ExpensesReport = () => {
  const [filteredExpenses, setFilteredExpenses] = useState(expensesData);

  const columns: ColumnsType<any> = [
    { title: "Descrição", dataIndex: "descricao", key: "descricao" },
    { title: "Data", dataIndex: "data", key: "data" },
    { title: "Valor", dataIndex: "valor", key: "valor" },
    { title: "Categoria", dataIndex: "categoria", key: "categoria" },
  ];

  return <Table dataSource={filteredExpenses} columns={columns} rowKey="id" pagination={{ pageSize: 5 }} />;
};

export default function Reports() {
  return (
    <ErpLayout>
      <Tabs defaultActiveKey="1">
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <DollarCircleOutlined /> Vendas
            </span>
          }
          key="1"
        >
          <Vendas />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <ShoppingOutlined /> Compras
            </span>
          }
          key="2"
        >
          <RelatorioCompra/>
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <ShoppingOutlined /> Recebimentos
            </span>
          }
          key="3"
        >
          <RelatorioRecebimentos/>
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <WalletOutlined /> Pagamentos
            </span>
          }
          key="4"
        >
          <PagamentoRelatorio />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <WalletOutlined /> Estoque
            </span>
          }
          key="5"
        >
          <InvPage />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <WalletOutlined /> Despesas
            </span>
          }
          key="6"
        >
          <Despesas />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span className="font-bold">
              <WalletOutlined /> Historicos
            </span>
          }
          key="7"
        >
          <History />
        </Tabs.TabPane>
      </Tabs>
    </ErpLayout>
  );
}
