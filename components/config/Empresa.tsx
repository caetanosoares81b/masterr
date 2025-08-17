import React, { useEffect, useState } from 'react';
import { UploadOutlined } from '@ant-design/icons';
import { Tabs, Form, Input, Select, Switch, Button, Upload, notification, Spin } from 'antd';
import axios from 'axios';
import Faturacao from "@/components/config/Faturacao";
import TabPane from "antd/es/tabs/TabPane";
import { decode } from 'jsonwebtoken';

const { Option } = Select;
interface DecodedToken {
  id:string,
  perfil: string;
  email: string;
  exp: number;  // Para controlar a expiração do token
}
interface Company{
  id:string,
  name:string,
  city:string,
  country:string,
  phone:string,
  logo:string,
  email:string,
  nuit:string
}
export default function Empresa() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false); // Estado para controle de carregamento
  const [user, setUser] = useState<DecodedToken | null>(null); 
  const [company,setCompany]=useState<Company | null>(null)
  useEffect(() => {
    const token = localStorage.getItem("user");  // Recupera o token JWT armazenado

    if (token) {
      try {
        // Decodifica o token e extrai os dados
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
   console.log(decodedUser)
        if (decodedUser) {
          setUser(decodedUser);  // Define os dados do usuário no estado
          console.log(user?.id)
          axios.get(`https://csssoftw4re4pi2-10.onrender.com/api/companies/${decodedUser.id}`,)
          .then((response)=>{
            console.log(response.data)
          })
          .catch((err)=>{
            console.log(err)
          })
        }
        console.log(decodedUser)
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  // Função para mostrar notificação de sucesso ou erro
  const openNotification = (type: 'success' | 'error', message: string, description: string) => {
    notification[type]({
      message,
      description,
      placement: 'topRight',
    });
  };

  // Função para processar e enviar dados usando Axios
  const handleSubmit = async () => {
 

  
    try {
      setLoading(true); // Ativa o estado de carregamento
      const values = await form.validateFields(); // Valida e obtém os valores do formulário
      console.log(user?.id)
      console.log("ooooooo")
      // Cria um FormData para enviar os dados do formulário
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('address', values.address);
      formData.append('city', values.city);
      formData.append('country', values.country);
      formData.append('phone', values.phone);
      formData.append('email', values.email);
      formData.append('nuit', values.Nuit);
      formData.append('userId', `${user?.id}`);
      formData.append('logo', values.logo.file)
      if (values.logoEmpresa && values.logo.file) {
        formData.append('logo', values.logo.file); // Adiciona o arquivo de logo
      }
      
  
      // Exibe o conteúdo do FormData
      formData.forEach((value, key) => {
        console.log(`${key}: ${value}`);
      });
  
      // Envia os dados para o servidor
      const response = await axios.post('http://localhost:3002/api/companies', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  
      openNotification('success', 'Sucesso', 'Dados enviados com sucesso!'); // Notificação de sucesso
      console.log('Dados enviados com sucesso:', response.data);
  
    } catch (error) {
      openNotification('error', 'Erro', 'Erro ao enviar os dados. Verifique os campos.'); // Notificação de erro
      console.error('Erro ao enviar dados:', error);
    } finally {
      setLoading(false); // Desativa o estado de carregamento
    }
  };
  

  return (
    <div className="max-w-4xl mx-auto p-4 bg-gray-100 rounded-lg shadow-md">
      {/* Spinner de Carregamento */}
      {loading && (
        <div className="loading-overlay">
          <Spin size="large" tip="Enviando dados..." />
        </div>
      )}

      <Form form={form} layout="vertical">
        <Tabs defaultActiveKey="1">
          {/* Informações Gerais */}
          <TabPane tab="Informações Gerais" key="1">
            <Form.Item
              label="Nome da Empresa"
              name="name"
              rules={[{ required: true, message: 'Por favor, insira o nome da empresa!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Endereço"
              name="address"
              rules={[{ required: true, message: 'Por favor, insira o endereço!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Cidade"
              name="city"
              rules={[{ required: true, message: 'Por favor, insira a cidade!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="País"
              name="country"
              rules={[{ required: true, message: 'Por favor, selecione o país!' }]}
            >
              <Select>
                <Option value="MZ">Moçambique</Option>
                <Option value="PT">Portugal</Option>
                <Option value="BR">Brasil</Option>
              </Select>
            </Form.Item>
            <Form.Item
              label="Telefone"
              name="phone"
              rules={[
                { required: true, message: 'Por favor, insira o telefone!' },
                { pattern: /^[0-9]+$/, message: 'O telefone deve conter apenas números!' }
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Nuit"
              name="Nuit"
              rules={[
                { required: true, message: 'Por favor, insira o telefone!' },
                { pattern: /^[0-9]+$/, message: 'O telefone deve conter apenas números!' }
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Por favor, insira o e-mail!' },
                { type: 'email', message: 'Por favor, insira um e-mail válido!' }
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item label="Logo da Empresa" name="logo">
              <Upload name="logo" beforeUpload={() => false}>
                <Button icon={<UploadOutlined />}>Carregar Logo</Button>
              </Upload>
            </Form.Item>
          </TabPane>

          {/* Contabilidade */}
          <TabPane tab="informacoes fisca" key="2">
            <Form.Item
              label="Ativar Contabilidade"
              name="ativarContabilidade"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Form.Item
              label="Plano de Contas"
              name="planoContas"
              rules={[{ required: true, message: 'Por favor, insira o plano de contas!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Período Fiscal"
              name="periodoFiscal"
              rules={[{ required: true, message: 'Por favor, insira o período fiscal!' }]}
            >
              <Input />
            </Form.Item>
          </TabPane>

          {/* Faturação */}
          <TabPane tab="Faturação" key="3">
            {/* Conteúdo do painel de Faturação */}
          </TabPane>

          {/* Segurança */}
          <TabPane tab="Segurança" key="4">
            <Faturacao />
          </TabPane>
        </Tabs>
        <Button type="primary" onClick={handleSubmit} disabled={loading}>
          Salvar Configuraxxções
        </Button>
      </Form>
    </div>
  );
}
