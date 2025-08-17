"use client";
import { Form, Input, Button, Checkbox, Select, Row, Col, Card, Divider, Space, message } from "antd";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { decode } from "jsonwebtoken";
const { Option } = Select;

const posicoes = ["Supervisor", "Vendedor", "Gestor Geral", "Gestor Financeiro", "Gestor de Armazém", "Gestor de Vendas"];
const modulosDisponiveis = ["POS", "ERP", "Administrador", "Definicoes"];

interface MyJwtPayload extends JwtPayload {
  id?: string;
  empresa?: any;
}

interface Empresa {
  id: number;
  descricao: string;
}
interface DecodedToken {
  empresa_id: string
  plano: any;
  empresa: any;
  id: any;
}


const UtilizadorForm = () => {
  const [form] = Form.useForm();
  const [selectedEmpresas, setSelectedEmpresas] = useState<string[]>([]);
  const [empresasDisponiveis, setEmpresasDisponiveis] = useState<Empresa[]>([]);
  const [posicaoSelecionada, setPosicaoSelecionada] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const router = useRouter();
    const [loadingForm, setLoadingForm] = useState<boolean>(false);
    const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
    

useEffect(() => {
      const token = localStorage.getItem("user");
       const companyData = localStorage.getItem("companyData");
      if (token ) {
        try {
          const decodedUser: DecodedToken = decode(token) as DecodedToken;
          if (!decodedUser.plano) {

  console.log(decodedUser)
      
        setUserId(decodedUser.id);
        setCompanyId(decodedUser.empresa_id);

   

            console.log(decodedUser.empresa.id)
            return;
          
          }
          if(companyData){
            
            const companyDataJson = JSON.parse(companyData);
            console.log("dados",companyDataJson)
            console.log(companyDataJson)

            setUserId(companyDataJson.admin_id);
       
     
    
            setCompanyId(companyDataJson.id);
     
            return;
          }
          
        } catch (error) {
          console.error("Erro ao decodificar o token:", error);
        }
      }
  
  
    }, []);

  const fetchEmpresas = async (id:any) => {
      try {
           const response = await fetch(`${URL_BASE}/listarUser/${id}`, {
            method: "GET",
            headers: {
               "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
      });

          if (!response.ok){
               const errorData = await response.json()
             throw new Error(errorData?.message?.description || `Erro ao carregar empresas: ${response.statusText}`)
          }

           const data = await response.json();
          if (data.success){
              setEmpresasDisponiveis(data.data);
          }else{
              throw new Error(data?.message?.description || `Erro ao carregar empresas: ${response.statusText}`)
        }

      } catch (error:any) {
         console.error("Erro ao carregar empresas:", error);
         message.error(error.message || "Não foi possível carregar as empresas.");
     }
  };
  
    const handlePosicaoChange = (value: string) => {
        setPosicaoSelecionada(value);
        form.setFieldsValue({ modulos: [] });
    };

    const handleSubmit = async (values: any) => {
        setLoadingForm(true);
      try {
            // Preparando os dados da requisição
            const requestData = {
              ...values,
              admin_id: userId,
              id_empresa: companyId,
               modulos: values.modulos || [],
            };
    
            console.log('Dados enviados:', requestData);
            // Enviando a requisição para criar o usuário
            const response = await fetch(`${URL_BASE}/criarUsuario`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
                body: JSON.stringify(requestData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                 console.error('Erro da API:', errorData);
              if (response.status === 409) {
                  message.error(errorData?.message?.description || "Erro ao salvar o utilizador")
               } else if (response.status === 400) {
                     message.error(errorData?.message?.description || "Erro ao salvar o utilizador")
               }else{
                     throw new Error(errorData?.message?.description || 'Erro ao salvar os dados do utilizador');
                 }
                 return;
            }

            const data = await response.json()
            if (data.success){
               message.success(data?.message?.description || "Utilizador criado com sucesso!");
              form.resetFields();
              // fetchUtilizadores(companyId);
            }else{
                 throw new Error(data?.message?.description || 'Erro ao salvar os dados do utilizador');
            }

      } catch (error:any) {
         console.error("Erro ao salvar o utilizador:", error);
          message.error(error.message || 'Não foi possível salvar o utilizador. Tente novamente.');
      } finally {
        setLoadingForm(false);
       }
    };

  const handleEmpresaChange = (checkedValues: any) => {
    setSelectedEmpresas(checkedValues);
  };
  const handleNovaEmpresa = () => {
    router.push("/caminho-para-criar-empresa");
  };
  
  return (
    <Form
      form={form}
      onFinish={handleSubmit}
      layout="vertical"
      style={{
        maxWidth: 900,
        margin: "0 auto",
        background: "#fff",
        padding: 24,
        borderRadius: 8,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
    >
      <Space style={{ width: "100%", justifyContent: "left" }}>
        <Button type="primary" htmlType="submit" style={{ width: 200 }} loading={loadingForm}>
          Salvar
        </Button>
        <Button htmlType="button" onClick={() => form.resetFields()} style={{ width: 200 }}>
          Limpar
        </Button>
      </Space>
      <Divider />
      <Card title="Informações do Utilizador" bordered={false} style={{ marginBottom: 24 }}>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="codigo" label="Código do Utilizador" rules={[{ required: true }]}>
              <Input placeholder="Código automático do utilizador" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="nome"
              label="Nome do Utilizador"
              rules={[{ required: true, message: "Nome do utilizador é obrigatório" }]}
            >
              <Input placeholder="Digite o nome do utilizador" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item
              name="email"
              label="E-mail"
              rules={[
                { required: true, message: "Por favor, insira o seu e-mail!" },
                {
                  type: "email",
                  message: "Por favor, insira um e-mail válido!",
                },
              ]}
            >
              <Input placeholder="Digite seu e-mail" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title="Configurações de Acesso" bordered={false} style={{ marginBottom: 24 }}>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="posicao" label="Posição" rules={[{ required: true }]}>
              <Select placeholder="Selecione a posição" onChange={handlePosicaoChange}>
                {posicoes.map((posicao) => (
                  <Option key={posicao} value={posicao}>
                    {posicao}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          
        </Row>
      </Card>

     

      <Divider />
    </Form>
  );
};

export default UtilizadorForm;