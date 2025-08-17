// components/DynamicStats.tsx
import { Card, Statistic, Row, Col } from 'antd';

const DynamicStats = () => (
  <Card title="Estatísticas Dinâmicas">
    <Row gutter={16}>
      <Col span={12}>
        <Statistic title="Crescimento de Vendas" value={20} suffix="%" />
      </Col>
      <Col span={12}>
        <Statistic title="Taxa de Conversão" value={15} suffix="%" />
      </Col>
    </Row>
  </Card>
);

export default DynamicStats;
