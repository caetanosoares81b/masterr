"use client";
import { Button, Card, Typography } from 'antd';
import { SmileOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph } = Typography;

const ResetPasswordSuccess = () => {
  const router = useRouter();

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f5f5f5' }}>
      <Card
        style={{
          maxWidth: '400px',
          width: '100%',
          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
          borderRadius: '10px',
          textAlign: 'center',
          padding: '20px',
        }}
      >
        <SmileOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
        <Title level={3}>Senha Redefinida com Sucesso!</Title>
        <Paragraph>
          Sua senha foi alterada com sucesso. Agora você pode acessar sua conta usando a nova senha.
        </Paragraph>
        <Button type="primary" size="large" onClick={() => router.push('/')}>
          Ir para Login
        </Button>
      </Card>
    </div>
  );
};

export default ResetPasswordSuccess;
