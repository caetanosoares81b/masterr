"use client";
import React, { useState } from "react";
import { Button, Form, Input, notification, Typography, Spin } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import Link from "next/link";

const { Title, Text } = Typography;

export default function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState<string>("");
  const router = useRouter();
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE
  const handleReset = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/resetpwd`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        notification.success({
          message: "Solicitação enviada",
          description:
            "Se o e-mail estiver registrado, você receberá um link para redefinir sua senha.",
        });
        router.push("/reset_password/success");
      } else {
        const result = await response.json();
        notification.error({
          message: "Erro",
          description: result.message || "Não foi possível processar sua solicitação.",
        });
      }
    } catch (error) {
      notification.error({
        message: "Erro no sistema",
        description: "Ocorreu um erro inesperado. Por favor, tente novamente.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className='md:w-full flex justify-center items-center dark:bg-slate-800 h-screen'>
          <img src="/bck0.png" alt="Background" className='md:w-[60%] w-full' />
        </div>
      <div className="w-full absolute  max-w-md p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
      <img src="/bck.png" className='w-36 mb-5' alt="Logo" />
        <Title level={3} className="text-center text-gray-800 dark:text-gray-100">
          Redefinir Senha
        </Title>
        <Text className="block text-center text-gray-600 dark:text-gray-400 mb-6">
          Insira seu e-mail para receber as instruções de redefinição de senha.
        </Text>
        
        <Form layout="vertical" onFinish={handleReset}>
          <Form.Item
            name="email"
            rules={[
              { required: true, message: "Por favor, insira seu e-mail." },
              { type: "email", message: "Por favor, insira um e-mail válido." },
            ]}
          >
            <Input
              size="large"
              prefix={<MailOutlined />}
              placeholder="Seu e-mail"
              onChange={(e) => setEmail(e.target.value)}
              className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            {loading ? <Spin /> : "Enviar Instruções"}
          </Button>
        </Form>
        <Link href="/" className="block text-center mt-4 text-blue-500 hover:underline">
          Voltar para o login
        </Link>
      </div>
    </main>
  );
}
