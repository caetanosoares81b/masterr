"use client"
import { Card, Statistic, Typography } from 'antd';
import { DollarCircleOutlined, LineChartOutlined, ArrowUpOutlined } from '@ant-design/icons';
import React from 'react';

// Definindo o tipo para os props do KPIPanel
interface KPIPanelProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode; // Novo prop opcional para ícone personalizado
}

const KPIPanel: React.FC<KPIPanelProps> = ({ title, value, icon }) => {
  return (
    <Card
      style={{
        backgroundColor: "#1a237e", // Azul-escuro
        color: "#ffffff",           // Texto branco
        borderRadius: 10,           // Bordas arredondadas
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', // Sombra leve para destaque
      }}
      bodyStyle={{
        display: 'flex',
        alignItems: 'center',
        padding: 20,
      }}
    >
      {/* Ícone do painel */}
      <div style={{ fontSize: 40, color: "#ffeb3b", marginRight: 16 }}>
        {icon}
      </div>

      <div>
        {/* Estilo para o título usando Typography */}
        <Typography.Text style={{ color: "#b0bec5", fontSize: 16 }}>
          {title}
        </Typography.Text>

        {/* Estilo para o valor */}
        <Statistic
          value={value}
          valueStyle={{
            fontSize: 26,
            fontWeight: 'bold',
            color: "#ffffff", // Valor em branco
          }}
        />
      </div>
    </Card>
  );
};

// Usando o componente com diferentes ícones
const Dashboard: React.FC = () => (
  <div style={{ padding: 24, display: 'flex', gap: 16 }}>
    <KPIPanel title="Vendas" value="R$ 1,000,000" icon={<DollarCircleOutlined />} />
    <KPIPanel title="Lucro" value="R$ 500,000" icon={<LineChartOutlined />} />
    <KPIPanel title="Despesas" value="R$ 300,000" icon={<ArrowUpOutlined />} />
  </div>
);

export default Dashboard;
