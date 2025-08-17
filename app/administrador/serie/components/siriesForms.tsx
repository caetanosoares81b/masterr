"use client";

import { Form, Input, Button, Card, Divider, Space, message, Spin } from "antd";
import { jwtDecode } from "jwt-decode";

import { useEffect, useState } from "react";

interface DecodedToken {
  id: number;
}

const SerieForm = () => {
  const [form] = Form.useForm();
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false); // Estado de carregamento

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setAuthToken(token);
      try {
        const decoded = jwtDecode<DecodedToken>(token);
        setUserId(decoded.id);
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
        message.error("Token inválido.");
      }
    }
  }, []);

  const handleSubmit = async (values: any) => {
    if (!userId) {
      message.error("Usuário não autenticado. Faça login para continuar.");
      return;
    }

    setLoading(true); // Inicia o carregamento

    try {
      const { ano, descricao } = values;
      if (!ano || ano < 1900 || ano > new Date().getFullYear()) {
        message.error("Ano inválido. Insira um ano válido.");
        return;
      }
      if (!descricao || descricao.trim() === "") {
        message.error("A descrição não pode estar vazia.");
        return;
      }

      const requestData = {
        ...values,
        user_id: userId,
      };

      const response = await fetch("http://localhost:3001/criarSeries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao salvar os dados da série");
      }

      message.success("Série criada com sucesso!");
      form.resetFields();
    } catch (error: any) {
      message.error(error.message || "Não foi possível salvar a série. Tente novamente.");
      console.error("Erro ao salvar a série:", error);
    } finally {
      setLoading(false); // Encerra o carregamento
    }
  };

  return (
    <Spin spinning={loading} tip="Salvando...">
      <Form
        form={form}
        onFinish={handleSubmit}
        layout="vertical"
        style={{
          maxWidth: 600,
          margin: "0 auto",
          background: "#fff",
          padding: 24,
          borderRadius: 8,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <Card title="Informações da Série" bordered={false}>
          <Form.Item
            name="ano"
            label="Ano da Série"
            rules={[{ required: true, message: "Por favor, insira o ano da série." }]}
          >
            <Input type="number" placeholder="Digite o ano da série" />
          </Form.Item>
          <Form.Item
            name="descricao"
            label="Descrição da Série"
            rules={[{ required: true, message: "Por favor, insira a descrição da série." }]}
          >
            <Input placeholder="Digite a descrição da série" />
          </Form.Item>
        </Card>

        <Divider />

        <Space style={{ width: "100%", justifyContent: "center" }}>
          <Button type="primary" htmlType="submit" style={{ width: 150 }} disabled={loading}>
            {loading ? "Salvando..." : "Salvar"}
          </Button>
          <Button
            htmlType="button"
            onClick={() => form.resetFields()}
            style={{ width: 150 }}
            disabled={loading}
          >
            Limpar
          </Button>
        </Space>
      </Form>
    </Spin>
  );
};

export default SerieForm;
