import React from 'react';
import { Form, Input, Select, Checkbox } from 'antd';

const { Option } = Select;

const IdentificationTab = () => {
  const [form] = Form.useForm();

  return (
    <Form form={form} layout="vertical">
      <Form.Item label="Utilizador" name="utilizador" initialValue="Admin">
        <Input />
      </Form.Item>
      <Form.Item label="E-mail" name="email" initialValue="999@gmail.com">
        <Input />
      </Form.Item>
      <Form.Item label="Telemóvel" name="telemovel">
        <Input />
      </Form.Item>
      <Form.Item label="Perfil sugerido" name="perfil" initialValue="super-admin">
        <Select>
          <Option value="super-admin">Super Administrador</Option>
          <Option value="admin">Administrador</Option>
          <Option value="tecnico">Técnico</Option>
        </Select>
      </Form.Item>
      <Form.Item label="Idioma" name="idioma" initialValue="pt">
        <Select>
          <Option value="pt">Português</Option>
          <Option value="en">Inglês</Option>
        </Select>
      </Form.Item>
      <Form.Item label="Password" name="password">
        <Input.Password />
      </Form.Item>
      <Form.Item label="Confirmação" name="confirm">
        <Input.Password />
      </Form.Item>
      <Form.Item name="permissions">
        <Checkbox.Group>
          <Checkbox value="super-admin" defaultChecked>Super Administrador</Checkbox>
          <Checkbox value="admin">Administrador</Checkbox>
          <Checkbox value="tecnico">Técnico</Checkbox>
        </Checkbox.Group>
      </Form.Item>
    </Form>
  );
};

export default IdentificationTab;
