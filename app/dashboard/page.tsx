"use client";
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Statistic, Spin, Button, DatePicker, message } from 'antd';
import { Line, Pie } from '@ant-design/charts';
import AdminLayout from '@/components/admin/layout';
import { motion } from 'framer-motion';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

interface User {
  key: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  lastLogin: string;
}

const Dashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  // Função para carregar usuários do localStorage
  const loadUsers = () => {
    const storedUsers = localStorage.getItem('users');
    try {
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      }
    } catch (e) {
      console.error('Erro ao carregar usuários do localStorage', e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'users') {
        loadUsers();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const safeDate = (date: string) => {
    return date ? new Date(date) : new Date();
  };

  const filterUsersByDateRange = (users: User[], range: [string, string] | null) => {
    if (!range) return users;
    const [start, end] = range.map(date => new Date(date));
    return users.filter(user => {
      const createdAt = new Date(user.createdAt);
      return createdAt >= start && createdAt <= end;
    });
  };

  const filteredUsers = filterUsersByDateRange(users, dateRange);

  const activeUsers = filteredUsers.filter(user => user.status === 'Ativo').length;
  const totalUsers = filteredUsers.length;

  const usersCreatedThisMonth = filteredUsers.filter(user => {
    const userDate = safeDate(user.createdAt);
    const now = new Date();
    return userDate.getMonth() === now.getMonth() && userDate.getFullYear() === now.getFullYear();
  }).length;

  const chartData = filteredUsers.reduce((acc: any, user) => {
    const userDate = safeDate(user.createdAt);
    const month = userDate.getMonth();
    const year = userDate.getFullYear();
    const key = `${month + 1}-${year}`;
    if (!acc[key]) {
      acc[key] = 0;
    }
    acc[key] += 1;
    return acc;
  }, {});

  const lineChartData = Object.keys(chartData).map(key => ({
    monthYear: key,
    count: chartData[key]
  }));

  const pieChartData = [
    { type: 'Ativo', value: activeUsers },
    { type: 'Inativo', value: totalUsers - activeUsers }
  ];

  const barChartData = lineChartData;

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null, dateStrings: [string, string]) => {
    if (dates && dates[0] && dates[1]) {
      setDateRange([dateStrings[0], dateStrings[1]]);
    } else {
      setDateRange(null);
    }
  };
  

  const handleExport = () => {
    if (filteredUsers.length === 0) {
      message.warning('Nenhum dado disponível para exportação.');
      return;
    }

    const csvContent = [
      ['Nome', 'Email', 'Função', 'Status', 'Data de Criação', 'Último Login'],
      ...filteredUsers.map(user => [
        user.name,
        user.email,
        user.role,
        user.status,
        user.createdAt,
        user.lastLogin
      ])
    ]
    .map(e => e.join(","))
    .join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'usuarios.csv';
    link.click();
  };

  return (
    <AdminLayout>
      <div style={{ padding: '24px', backgroundColor: '#f0f2f5' }}>
        <Title level={2} style={{ marginBottom: 24 }}>Dashboard de Usuários</Title>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <Spin size="large" />
          </div>
        ) : (
          <>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={12}>
                <RangePicker onChange={handleDateRangeChange} />
              </Col>
              <Col span={12}>
                <Button type="primary" onClick={handleExport}>Exportar Dados</Button>
              </Col>
            </Row>

            {totalUsers === 0 ? (
              <div style={{ textAlign: 'center', marginTop: 50 }}>
                <Title level={4}>Nenhum usuário encontrado no intervalo selecionado.</Title>
              </div>
            ) : (
              <>
                <Row gutter={16}>
                  <Col span={8}>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Card bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <Statistic title="Total de Usuários" value={totalUsers} />
                      </Card>
                    </motion.div>
                  </Col>
                  <Col span={8}>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Card bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <Statistic title="Usuários Ativos" value={activeUsers} />
                      </Card>
                    </motion.div>
                  </Col>
                  <Col span={8}>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Card bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <Statistic title="Usuários Criados Este Mês" value={usersCreatedThisMonth} />
                      </Card>
                    </motion.div>
                  </Col>
                </Row>

                <Row gutter={16} style={{ marginTop: 24 }}>
                  <Col span={12}>
                    <Card title="Usuários Criados por Mês" bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                      <Line
                        data={barChartData}
                        xField="monthYear"
                        yField="count"
                        seriesField="monthYear"
                        xAxis={{ title: { text: 'Mês/Ano' }, label: { style: { fontSize: 12 } } }}
                        yAxis={{ title: { text: 'Número de Usuários' }, label: { style: { fontSize: 12 } } }}
                        animation={{ enter: { duration: 500, easing: 'easeInOut' } }}
                        color={['#1890ff']}
                      />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="Distribuição de Usuários Ativos/Inativos" bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                      <Pie
                        data={pieChartData}
                        angleField="value"
                        colorField="type"
                        label={{
                          type: 'outer',
                          content: '{name} ({percentage})',
                          style: { fontSize: 14 }
                        }}
                        legend={{
                          position: 'bottom',
                          itemName: { style: { fontSize: 14 } }
                        }}
                        animation={{ enter: { duration: 500, easing: 'easeInOut' } }}
                        color={['#52c41a', '#ff4d4f']}
                      />
                    </Card>
                  </Col>
                </Row>
              </>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
