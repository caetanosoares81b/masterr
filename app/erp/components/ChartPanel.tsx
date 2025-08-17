// components/ChartPanel.tsx
import { Card, Spin } from 'antd';
import { Line } from '@ant-design/charts';

interface ChartPanelProps {
  data: Array<{ date: string; value: number }>;
  loading: boolean;
}

const ChartPanel: React.FC<ChartPanelProps> = ({ data, loading }) => {
  const config = {
    data,
    xField: 'date',
    yField: 'value',
    point: { size: 5, shape: 'diamond' },
  };

  return (
    <Card title="Desempenho de Vendas">
      {loading ? (
        <Spin size="large" />
      ) : (
        <Line {...config} />
      )}
    </Card>
  );
};

export default ChartPanel;
