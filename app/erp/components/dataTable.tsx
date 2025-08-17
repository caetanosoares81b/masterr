// components/DataTable.tsx
import { Card, Table, Tag, Space } from 'antd';

const DataTable: React.FC = () => {
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Cliente', dataIndex: 'client', key: 'client' },
    { title: 'Data', dataIndex: 'date', key: 'date' },
    { title: 'Status', dataIndex: 'status', key: 'status' },
  ];

  const data = [
    { id: '001', client: 'Empresa A', date: '2024-01-01', status: 'Pago' },
    { id: '002', client: 'Empresa B', date: '2024-01-02', status: 'Pendente' },
    { id: '003', client: 'Empresa C', date: '2024-01-03', status: 'Pago' },
  ];

  return (
    <Card title="Registros de Transações">
      <Table columns={columns} dataSource={data} rowKey="id" />
    </Card>
  );
};

export default DataTable;
