"use client";
import { FC } from 'react';
import { Result, Button } from 'antd';
import { useRouter } from 'next/navigation';

const NotAuthorized: FC = () => {
  const router = useRouter();

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>😢</div>
        <h1 style={{ fontSize: '36px', marginBottom: '16px' }}>Acesso Negado</h1>
        <p style={{ fontSize: '18px', marginBottom: '24px', color: '#595959' }}>
          Você não tem permissão para acessar esta página.
        </p>
        <Button type="primary" onClick={() => router.push('/')} style={{ fontSize: '16px' }}>
          Voltar para a Página Inicial
        </Button>
      </div>
    </div>
  );
};

export default NotAuthorized;
