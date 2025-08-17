"use client"
import React, { useState } from "react";
import { Card, Form, Select, Button, Switch, Typography } from "antd";
import MainLayout from "../layout";


const { Title } = Typography;

const SystemSettings: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState("system");

  return (

      <Card>
        <Title level={4}>Configurações do Sistema</Title>
        <Form layout="vertical">
          <Form.Item label="Fuso Horário" name="timezone">
            <Select placeholder="Selecione o fuso horário">
              <Select.Option value="Africa/Maputo">África/Maputo</Select.Option>
              <Select.Option value="UTC">UTC</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="Manutenção">
            <Switch /> <span>Habilitar modo de manutenção</span>
          </Form.Item>
          <Button type="primary">Salvar Alterações</Button>
        </Form>
      </Card>

  );
};

export default SystemSettings;
