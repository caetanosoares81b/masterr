"use client";

import React, { useEffect, useState } from "react";
import { Layout, Row, Col, Card, Statistic, Table, Divider, Spin, message } from "antd";
import {
  UserOutlined,
  BarChartOutlined,
  BankOutlined,
  GlobalOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import "./spiner.css"; // Importa o CSS para o spinner personalizado
import AdminLayout from "@/components/admin/dashbord/adminDashboard";

const { Header, Content, Footer } = Layout;

// Componente de Spinner Triangular
const TriangleSpinner = () => (
  <div className="triangle-spinner">
    <div></div>
    <div></div>
    <div></div>
  </div>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    empresasCriadas: 0,
    numeroClientes: 0,
    faturamentoTotal: 0,
    regioesAtendidas: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [topEmpresas, setTopEmpresas] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("user") || "";
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, activitiesRes, empresasRes] = await Promise.all([
        fetch("/api/dashboard/stats", { headers }),
        fetch("/api/dashboard/recent-activities", { headers }),
        fetch("/api/dashboard/top-empresas", { headers }),
      ]);

      if (!statsRes.ok || !activitiesRes.ok || !empresasRes.ok) {
        throw new Error("Erro ao buscar dados do servidor.");
      }

      const statsData = await statsRes.json();
      const activitiesData = await activitiesRes.json();
      const empresasData = await empresasRes.json();

      setStats(statsData);
      setRecentActivities(activitiesData);
      setTopEmpresas(empresasData);
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard:", error);
    
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const columnsActivities = [
    { title: "Ação", dataIndex: "action", key: "action" },
    { title: "Utilizador", dataIndex: "user", key: "user" },
    { title: "Data", dataIndex: "date", key: "date" },
  ];

  const columnsEmpresas = [
    { title: "Empresa", dataIndex: "empresa", key: "empresa" },
    { title: "Clientes", dataIndex: "clientes", key: "clientes" },
    { title: "Faturamento", dataIndex: "faturamento", key: "faturamento" },
  ];

  return (
    <AdminLayout>
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ background: "#fff", textAlign: "center", padding: 0 }}>
        <h1 style={{ margin: 0 }}>Painel Administrativo</h1>
      </Header>
      <Content style={{ margin: "16px", padding: "24px", background: "#f0f2f5" }}>
        <Spin spinning={loading} indicator={<TriangleSpinner />} tip="Carregando dados...">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Empresas Criadas"
                  value={stats.empresasCriadas}
                  prefix={<BankOutlined style={{ color: "#1890ff" }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Clientes"
                  value={stats.numeroClientes}
                  prefix={<TeamOutlined style={{ color: "#52c41a" }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Faturamento Total"
                  value={stats.faturamentoTotal}
                  prefix={<BarChartOutlined style={{ color: "#fa541c" }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Regiões Atendidas"
                  value={stats.regioesAtendidas}
                  prefix={<GlobalOutlined style={{ color: "#722ed1" }} />}
                />
              </Card>
            </Col>
          </Row>

          <Divider orientation="center" style={{ margin: "24px 0" }}>
            Atividades Recentes
          </Divider>

          <Table
            dataSource={recentActivities}
            columns={columnsActivities}
            pagination={{ pageSize: 5 }}
            rowKey="id"
            size="middle"
          />

          <Divider orientation="center" style={{ margin: "24px 0" }}>
            Principais Empresas
          </Divider>

          <Table
            dataSource={topEmpresas}
            columns={columnsEmpresas}
            pagination={{ pageSize: 3 }}
            rowKey="id"
            size="middle"
          />
        </Spin>
      </Content>
      <Footer style={{ textAlign: "center" }}>
        Sistema ERP ©2024 - Todos os direitos reservados.
      </Footer>
    </Layout>
    </AdminLayout>
  );
};

export default Dashboard;
