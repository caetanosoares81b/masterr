// components/TaskList.tsx
import { Card, List, Typography, Spin } from 'antd';

interface Task {
  title: string;
  description: string;
}

const tasks: Task[] = [
  { title: 'Aprovar faturas', description: 'Faturas pendentes para aprovação.' },
  { title: 'Revisar orçamento', description: 'Orçamento trimestral a ser revisto.' },
  { title: 'Atualizar inventário', description: 'Atualizar status do inventário.' },
];

const TaskList: React.FC = () => (
  <Card title="Tarefas Pendentes">
    <Spin spinning={false}>
      <List
        size="small"
        bordered
        dataSource={tasks}
        renderItem={(item) => (
          <List.Item>
            <Typography.Text strong>{item.title}</Typography.Text>
            <div>{item.description}</div>
          </List.Item>
        )}
      />
    </Spin>
  </Card>
);

export default TaskList;
