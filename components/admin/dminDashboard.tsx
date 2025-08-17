// components/AdminDashboard.js
import { Form, Input, Button } from 'antd';

const ManageProfiles = () => (
  <Form layout="vertical">
    <Form.Item label="Nome do Perfil">
      <Input placeholder="Digite o nome do perfil" />
    </Form.Item>
    <Form.Item>
      <Button type="primary" htmlType="submit">
        Salvar
      </Button>
    </Form.Item>
  </Form>
);

export default ManageProfiles;
