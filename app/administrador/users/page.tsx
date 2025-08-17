"use client";
import React from 'react';
import { Tabs, Form, Input, Select, Checkbox, Button } from 'antd';
import AdminLayout from '@/components/admin/layout';

const { TabPane } = Tabs;
const { Option } = Select;

const AdminProperties = () => {
  const [form] = Form.useForm();

  return (
    <AdminLayout>
    <div className="max-w-2xl mx-auto p-4 bg-gray-100 rounded-lg shadow-md">
      <Tabs defaultActiveKey="1">
        <TabPane tab="Identificação" key="1">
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
        </TabPane>
        <TabPane tab="Permissões" key="2">
          {/* Conteúdo das permissões */}
        </TabPane>
        <TabPane tab="Módulos" key="3">
          {/* Conteúdo dos módulos */}
        </TabPane>
        {/* Adicione as outras abas aqui */}
      </Tabs>

      <div className="flex justify-end mt-4">
        <Button type="primary" className="mr-2">Confirmar</Button>
        <Button>Cancelar</Button>
      </div>
    </div>
    </AdminLayout>
  );
};

export default AdminProperties;
