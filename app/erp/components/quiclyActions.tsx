// components/QuickActions.tsx
import { Card, Button, Space } from 'antd';

const QuickActions = () => (
  <Card title="Ações Rápidas">
    <Space direction="vertical" style={{ width: '100%' }}>
      <Button type="primary">Adicionar Novo Produto</Button>
      <Button>Visualizar Relatórios</Button>
      <Button>Gerenciar Usuários</Button>
    </Space>
  </Card>
);

export default QuickActions;
