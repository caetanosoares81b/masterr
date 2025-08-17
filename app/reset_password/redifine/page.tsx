"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Input, Button, Typography, Form, Alert, message } from "antd";
import { useState, useEffect, Suspense } from "react"; // 1. Import do Suspense

const { Title } = Typography;


// 2. Componente extraído ResetPasswordForm
const ResetPasswordForm = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const BASE_URL = process.env.NEXT_PUBLIC_URL_BASE;
    const FRONT_URL = process.env.NEXT_PUBLIC_FRONT_URL;

    // Obtém o token dos parâmetros da URL
    const token = searchParams.get("token");

    useEffect(() => {
        if (!BASE_URL) {
            message.error(
                "A variável de ambiente NEXT_PUBLIC_URL_BASE não está definida."
            );
        }
        if (!FRONT_URL) {
            message.error(
                "A variável de ambiente NEXT_PUBLIC_FRONT_URL não está definida."
            );
        }
    }, [BASE_URL, FRONT_URL]);

    useEffect(() => {
        if (!token) {
            router.push("/login");
        }
    }, [token, router]);

    const handleSubmit = async (values: {
        password: string;
        confirmPassword: string;
    }) => {
        const { password, confirmPassword } = values;

        if (password !== confirmPassword) {
            setError("As senhas não coincidem.");
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch(`${BASE_URL}/pwdreset`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ token, password }),
            });

            const data = await response.json();
            if (response.ok) {
                setSuccess("Senha redefinida com sucesso! Você será redirecionado...");
                setTimeout(() => {
                    router.push("/");
                }, 3000);
            } else {
                setError(data.message || "Erro ao redefinir a senha.");
                setTimeout(() => {
                    setError(null);
                }, 5000);
            }
        } catch (err: any) {
            setError("Erro ao conectar ao servidor.");
            setTimeout(() => {
                setError(null);
            }, 5000);
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return <></>;
    }

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh",
                backgroundColor: "#f0f2f5",
            }}
        >
            <div className='md:w-full flex justify-center items-center dark:bg-slate-800 h-screen'>
          <img src="/bck0.png" alt="Background" className='md:w-[60%] w-full' />
        </div>
            <div className="absolute"
                style={{
                    maxWidth: "400px",
                    width: "100%",
                    padding: "20px",
                    background: "#fff",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    borderRadius: "10px",
                }}
            ><img src="/bck.png" className='w-36 mb-5' alt="Logo" />
                <Title level={3} style={{ textAlign: "center", marginBottom: "20px" }}>
                    Redefinir Senha
                </Title>

                {error && (
                    <Alert
                        message={error}
                        type="error"
                        showIcon
                        style={{ marginBottom: "20px" }}
                    />
                )}
                {success && (
                    <Alert
                        message={success}
                        type="success"
                        showIcon
                        style={{ marginBottom: "20px" }}
                    />
                )}

                <Form form={form} layout="vertical" onFinish={handleSubmit}>
                    <Form.Item
                        label="Nova Senha"
                        name="password"
                        rules={[
                            { required: true, message: "Por favor, insira sua nova senha." },
                            { min: 6, message: "A senha deve ter pelo menos 6 caracteres." },
                        ]}
                    >
                        <Input.Password placeholder="Digite sua nova senha" />
                    </Form.Item>

                    <Form.Item
                        label="Confirme a Nova Senha"
                        name="confirmPassword"
                        rules={[
                            {
                                required: true,
                                message: "Por favor, confirme sua nova senha.",
                            },
                            { min: 6, message: "A senha deve ter pelo menos 6 caracteres." },
                        ]}
                    >
                        <Input.Password placeholder="Confirme sua nova senha" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" block loading={loading}>
                            Redefinir Senha
                        </Button>
                    </Form.Item>
                </Form>

                <Button
                    type="default"
                    block
                    onClick={() => router.push("/")}
                    style={{ marginTop: "10px" }}
                >
                    Voltar para a Página Inicial
                </Button>
            </div>
        </div>
    );
}


// 3. Componente ResetPassword com Suspense
const ResetPassword = () => {
    return (
      <Suspense fallback={<div>Carregando...</div>}>
          <ResetPasswordForm />
      </Suspense>
    );
  }

export default ResetPassword;