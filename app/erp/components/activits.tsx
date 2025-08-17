// components/RecentActivities.tsx
import { Card, List, Spin, Typography } from 'antd';

const RecentActivities: React.FC<{ activities: string[]; loading: boolean }> = ({ activities, loading }) => (
  <Card title="Atividades Recentes">
    <Spin spinning={loading}>
      <List
        size="small"
        bordered
        dataSource={activities}
        renderItem={(item) => <List.Item>{item}</List.Item>}
      />
    </Spin>
  </Card>
);

export default RecentActivities;
