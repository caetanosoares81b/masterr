"use client"
import ErpLayout from '@/components/admin/erpl4tout';
import { Typography } from 'antd';

const { Title } = Typography;

export default function Pagamentos() {
  return (
    <ErpLayout>
    <div style={{ padding: 24 }}>
      <Title level={2}>Stock</Title>
      <p>Gerencie seu Stock aqui.</p>
    </div>
    </ErpLayout>
  );
}
