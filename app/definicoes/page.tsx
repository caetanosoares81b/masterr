"use client"

import React, { useState } from "react";
import { Card, Form, Input, Button, Switch, Typography } from "antd";
import MainLayout from "./layout";


const { Title } = Typography;

const UserSettings: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState("users");

  return (
    
 
      <Card>
        <Title level={4}>Configurações de Usuários</Title>
        <Form layout="vertical">
          <Form.Item label="Nome do Administrador" name="adminName">
            <Input placeholder="Digite o nome do administrador" />
          </Form.Item>
          <Form.Item label="Email de Contato" name="email">
            <Input placeholder="Digite o email" type="email" />
          </Form.Item>
          <Form.Item label="Notificar alterações por email">
            <Switch />
          </Form.Item>
          <Button type="primary">Salvar Alterações</Button>
        </Form>
      </Card>
  
  );
};

export default UserSettings;
