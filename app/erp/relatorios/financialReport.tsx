import React, { useEffect, useState } from 'react';
import { Table, Layout, message } from 'antd';

const { Content } = Layout;

const FinancialReport: React.FC = () => {
  const [salesData, setSalesData] = useState([]);
  const [expensesData, setExpensesData] = useState([]);
  const [paymentsData, setPaymentsData] = useState([]);
  const [receivablesData, setReceivablesData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFinancialData();
  }, []);

  const fetchFinancialData = async () => {
    try {
      // Fetch sales data
      const salesResponse = await fetch('/api/sales');
      const sales = await salesResponse.json();
      setSalesData(sales);

      // Fetch expenses data
      const expensesResponse = await fetch('/api/expenses');
      const expenses = await expensesResponse.json();
      setExpensesData(expenses);

      // Fetch payments data
      const paymentsResponse = await fetch('/api/payments');
      const payments = await paymentsResponse.json();
      setPaymentsData(payments);

      // Fetch receivables data
      const receivablesResponse = await fetch('/api/receivables');
      const receivables = await receivablesResponse.json();
      setReceivablesData(receivables);

      setLoading(false);
    } catch (error) {
      console.error('Erro ao buscar dados financeiros:', error);
      message.error('Erro ao buscar dados financeiros.');
      setLoading(false);
    }
  };

  const calculateTotal = (data: any[], key: string) => {
    return data.reduce((acc, item) => acc + parseFloat(item[key] || 0), 0);
  };

  const totalSales = calculateTotal(salesData, 'amount');
  const totalExpenses = calculateTotal(expensesData, 'amount');
  const totalPayments = calculateTotal(paymentsData, 'amount');
  const totalReceivables = calculateTotal(receivablesData, 'amount');
  const netProfit = totalSales - totalExpenses;

  return (
    <Layout>
      <Content style={{ padding: '20px' }}>
        <h1>Relatório Financeiro</h1>
        <Table
          loading={loading}
          dataSource={[
            { key: '1', description: 'Total de Vendas', amount: totalSales },
            { key: '2', description: 'Total de Despesas', amount: totalExpenses },
            { key: '3', description: 'Total de Pagamentos', amount: totalPayments },
            { key: '4', description: 'Total de Recebimentos', amount: totalReceivables },
            { key: '5', description: 'Lucro Líquido', amount: netProfit },
          ]}
          columns={[
            { title: 'Descrição', dataIndex: 'description', key: 'description' },
            { title: 'Valor (MZN)', dataIndex: 'amount', key: 'amount', render: (value) => value.toFixed(2) },
          ]}
          pagination={false}
        />
      </Content>
    </Layout>
  );
};

export default FinancialReport; 