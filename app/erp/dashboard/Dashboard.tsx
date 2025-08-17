"use client"
import React, { useEffect, useState } from 'react';
import { Layout, Card, Row, Col, DatePicker, Select, Spin } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const { Content } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;

const Dashboard: React.FC = () => {
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch sales data
      const response = await fetch('/api/sales');
      const data = await response.json();
      setSalesData(data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao buscar dados do dashboard:', error);
      setLoading(false);
    }
  };

  const handleDateChange = (dates: any) => {
    console.log('Selected dates:', dates);
    // Implementar lógica para filtrar dados com base nas datas selecionadas
  };

  const handleFilterChange = (value: string) => {
    console.log('Selected filter:', value);
    // Implementar lógica para filtrar dados com base no filtro selecionado
  };

  return (
    <Layout>
      <Content style={{ padding: '20px' }}>
        <h1>Dashboard Financeiro</h1>
        <Row gutter={16}>
          <Col span={8}>
            <Card title="Filtros">
              <RangePicker onChange={handleDateChange} style={{ width: '100%' }} />
              <Select defaultValue="all" style={{ width: '100%', marginTop: '10px' }} onChange={handleFilterChange}>
                <Option value="all">Todos</Option>
                <Option value="sales">Vendas</Option>
                <Option value="purchases">Compras</Option>
              </Select>
            </Card>
          </Col>
          <Col span={16}>
            <Card title="Gráfico de Vendas">
              {loading ? (
                <Spin />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="amount" stroke="#8884d8" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default Dashboard; 