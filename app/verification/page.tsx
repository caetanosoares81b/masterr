"use client";
import React, { useState, useEffect } from 'react';
import { Button, Form, Input, notification } from 'antd';
import { useRouter } from 'next/navigation';

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

export default function VerificationPage() {
  const Router = useRouter();
  const [loading, setLoading] = useState(false);
  const [codigo, setCodigo] = useState<string | undefined>(undefined);
  const [userId, setUserId] = useState<number | undefined>(undefined);

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      setUserId(parseInt(storedUserId, 10));
    }
  }, []);

  const onFinish = async () => {
    console.log(codigo)
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${URL_BASE}/verificarcodigo`, {
        method: "POST",
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ codigo, userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao verificar código");
      }

      const data = await response.json();
      notification.success({
        message: "Verificação bem-sucedida",
        description: "Código verificado com sucesso. Redirecionando..."
      });

      // Redireciona para o dashboard ou outra página após a verificação
      Router.push("/start");
    } catch (error: any) {
      notification.error({
        message: "Erro na Verificação",
        description: error.message || "Ocorreu um erro ao verificar o código. Por favor, tente novamente."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex flex-col items-center justify-center relative">
    <div className='md:w-full flex justify-center items-center dark:bg-slate-800 h-screen'>
          <img src="/bck0.png" alt="Background" className='md:w-[60%] w-full' />
        </div>
    <div className=' flex absolute top-0 left-0 bottom-0 right-0  w-full h-full justify-center items-center'>
      {/* Botão de voltar */}
      <button 
        onClick={() => Router.push('/')}
        className="absolute top-8 left-8 p-2 text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-2"
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-5 w-5" 
          viewBox="0 0 20 20" 
          fill="currentColor"
        >
          <path 
            fillRule="evenodd" 
            d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" 
            clipRule="evenodd" 
          />
        </svg>
        <span>Voltar</span>
      </button>

      <div className="w-[380px] px-4">
        
        <div className="bg-white rounded-xl shadow-lg overflow-hidden p-5">
    
        <img src="/bck.png" className='w-36 mb-5' alt="Logo" />
     
          <div className="p-3">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Verificação 
              </h2>
              <p className="text-gray-600">
                Digite o código de verificação para Autenticar sua Conta
              </p>
            </div>

            <Form
              name="verification"
              onFinish={onFinish}
              className="space-y-6"
            >
              <Form.Item
                name="codigo"
                rules={[{ required: true, message: 'Por favor, insira o código de verificação' }]}
              >
                <Input 
                  placeholder="Digite o código de verificação"
                  onChange={(e) => setCodigo(e.target.value)}
                />
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit"
                  loading={loading}
                >
                  Verificar Código
                </Button>
              </Form.Item>
            </Form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Não tem o código? Entre em contato com o{' '}
                <a href="#" className="text-blue-600 hover:text-blue-800 font-medium">
                  suporte
                </a>
              </p>
            </div>
          </div>
        </div>
      </div></div>
    </div>
  );
}