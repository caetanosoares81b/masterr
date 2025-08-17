import React from 'react';
import { Row, Col, Card } from 'antd';
import InventarioLayout from '../page';


const RelatoriosPage: React.FC = () => {
  return (
    <InventarioLayout>
      <h2>Relatórios de Inventário</h2>
      <Row gutter={16}>
        <Col span={8}>
          <Card title="Total de Produtos" bordered={false}>300 Produtos</Card>
        </Col>
        <Col span={8}>
          <Card title="Movimentações Recentes" bordered={false}>Últimas movimentações aqui...</Card>
        </Col>
        <Col span={8}>
          <Card title="Estoque Baixo" bordered={false}>Produtos com estoque crítico...</Card>
        </Col>
      </Row> 
    </InventarioLayout>
  );
};

export default RelatoriosPage;
