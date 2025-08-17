"use client";

import {
  Form,
  Input,
  Button,
  Upload,
  Select,
  Row,
  Col,
  Card,
  Divider,
  Space,
  message,
  Avatar,
  Spin,
} from "antd";
import {
  UploadOutlined,
  MailOutlined,
  HomeOutlined,
  BankOutlined,
  GlobalOutlined,
  PhoneOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { useState, useEffect } from "react";
import { jwtDecode, JwtPayload } from "jwt-decode";


const { Option } = Select;

const provincias: string[] = [
  "Maputo",
  "Gaza",
  "Inhambane",
  "Sofala",
  "Manica",
  "Tete",
  "Zambézia",
  "Nampula",
  "Niassa",
  "Cabo Delgado",
];

interface EmpresaFormData {
  codigo?: string;
  descricao?: string;
  nuit?: string;
  capitalSocial?: string;
  email?: string;
  morada?: string;
  provincia?: string;
  cidade?: string;
  bairro?: string;
  numero?: string;
  website?: string;
  banco?: string;
  numeroConta?: string;
  nib?: string;
  iban?: string;
  swift?: string;
  serieTrabalho?: string;
  iva:string
}

interface MyJwtPayload extends JwtPayload {
  plano: any;
  id?: string;
}

const EmpresaForm = () => {

  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
  const [form] = Form.useForm<EmpresaFormData>();
  const [telefones, setTelefones] = useState<string[]>([""]);
  const [logotipoUrl, setLogotipoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fileList, setFileList] = useState<any[]>([]);
  const [codigo, setCodigo] = useState<string>("");
  const [userId, setUserId] = useState<string | null>(null);
  const [loadingForm, setLoadingForm] = useState<boolean>(false);
  const [plano, setPlano] = useState<string>("");
  
  useEffect(() => {
    const token = localStorage.getItem("user") || '';
    if (token) {
      console.log(token)
      try {
        const decodedToken = jwtDecode<MyJwtPayload>(token);
        console.log(decodedToken)
        setUserId(decodedToken.id || null);
        setPlano(decodedToken.plano.id);
        console.log("User ID:", decodedToken.id);
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  useEffect(() => {
    const fetchCodigo = async () => {
      try {
        const response = await fetch(`${URL_BASE}/empresas/nextCode`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('user') || ''}`,
          },
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            message.error("Sessão expirada. Por favor, faça login novamente.");
            // Opcional: redirecionar para página de login
            return;
          }
          throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        setCodigo(data.nextCode);
        form.setFieldsValue({ codigo: data.nextCode });
      } catch (error) {
        console.error("Erro ao buscar código:", error);
        message.error("Não foi possível carregar o código da empresa");
      }
    };
    fetchCodigo();
  }, [form]);

  const handleSubmit = async (values: EmpresaFormData) => {
    setLoadingForm(true);
    console.log(values)
    const novaEmpresa = {
      ...values,
      telefones,
      logotipoUrl,
      userId:userId || null, // Inclui o userId no payload
      plano_id: plano
    };
   console.log(novaEmpresa)
    try {
      const response = await fetch(`${URL_BASE}/criarEmpresas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
         Authorization: `Bearer ${localStorage.getItem('user') || ''}`,
          
        },
        body: JSON.stringify(novaEmpresa),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }

      message.success("Dados da empresa salvos com sucesso!");
      form.resetFields();
      setTelefones([""]);
      setLogotipoUrl(null);
      setFileList([]);
    } catch (error: any) {
      setLoadingForm(false);
      message.error(error.message || "Erro ao salvar os dados. Por favor, tente novamente.");
    }
    setLoadingForm(false);
  };

  const handleAddTelefone = () => {
    setTelefones([...telefones, ""]);
  };

  const handleRemoveTelefone = (index: number) => {
    const novosTelefones = telefones.filter((_, i) => i !== index);
    setTelefones(novosTelefones);
  };

  const handleTelefoneChange = (index: number, value: string) => {
    const novosTelefones = [...telefones];
    novosTelefones[index] = value;
    setTelefones(novosTelefones);
  };

  const beforeUpload = (file: any) => {
    // Verificar se o tipo de arquivo é suportado (JPEG ou PNG)
    const isSupportedType =
      file.type === "image/jpeg" || file.type === "image/jpg" || file.type === "image/png";
  
    if (!isSupportedType) {
      message.error("Apenas arquivos JPEG e PNG são permitidos.");
      return Upload.LIST_IGNORE; // Bloqueia o upload do arquivo inválido
    }
  
    // Verificar se o tamanho do arquivo é menor ou igual a 1MB
    const isLt1M = file.size / 1024 / 1024 <= 1; // Converte o tamanho para MB e compara
    if (!isLt1M) {
      message.error("O arquivo deve ter no máximo 1MB.");
      return Upload.LIST_IGNORE; // Bloqueia o upload de arquivos maiores que 1MB
    }
  
    return true; // Permite o upload se todos os critérios forem atendidos
  };
  

  const handleUploadLogotipo = ({ file, fileList }: { file: any; fileList: any[] }) => {
    setFileList(fileList);
  
    if (file.originFileObj) {
      setLoading(true);
  
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string; // Resultado como string Base64
        setLogotipoUrl(result); // Salva o Base64 completo no estado
        console.log(result); // Mostra o Base64 no console
        setLoading(false);
      };
  
      reader.onerror = () => {
        setLoading(false);
        message.error("Falha ao carregar o logotipo.");
      };
  
      reader.readAsDataURL(file.originFileObj); // Lê o arquivo como Data URL
    }
  };
  

  const uploadButton = (
    <div>
      <UploadOutlined />
      <div style={{ marginTop: 8 }}>Carregar</div>
    </div>
  );

  return (
    <div>
     {loadingForm && (
        <div className="absolute w-full h-screen flex justify-center items-center bg-white/75 top-0 left-0">
          <Spin tip="Carregando informações da empresa..." size="large" />
        </div>
      )}
  
    <Form<EmpresaFormData>
      form={form}
      onFinish={handleSubmit}
      layout="vertical"
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        background: "#f0f2f5",
        padding: 24,
        borderRadius: 8,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
    >
      <Space style={{ width: "100%", justifyContent: "left" }}>
        <Button type="primary" htmlType="submit" loading={loadingForm} style={{ width: 180 }}>
          Salvar
        </Button>
        <Button htmlType="button" onClick={() => form.resetFields()} style={{ width: 180 }}>
          Limpar
        </Button>
      </Space>
      <Card
        title={<span><BankOutlined /> Informações Básicas</span>}
        bordered={false}
        style={{ marginBottom: 24, borderRadius: 8 }}
      >
        <div className="flex justify-start w-full">

        <Form.Item
              name="logotipo"
              label="Logotipo"
              
            >
              <Upload
                listType="picture-card"
                fileList={fileList}
                showUploadList={false}
                beforeUpload={beforeUpload}
                onChange={handleUploadLogotipo}
              >
                {loading ? (
                  <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
                ) : logotipoUrl ? (
                  <Avatar src={logotipoUrl} shape="square" size={64} />
                ) : (
                  uploadButton
                )}
              </Upload>
            </Form.Item>
        </div>
        <Row gutter={24}>
          <Col span={8}>
            <Form.Item
              name="codigo"
              label="Código da Empresa"

            >
              <Input placeholder="Código automático da empresa" value={codigo} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="descricao"
              label="Descrição da Empresa"
              rules={[{ required: true, message: "Por favor, insira a descrição da empresa." }]}
            >
              <Input placeholder="Digite a descrição da empresa" prefix={<HomeOutlined />} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="nuit"
              label="NUIT"
              rules={[{ pattern: /^\d{9}$/, message: "Insira um NUIT válido (9 dígitos)." }]}
            >
              <Input placeholder="Digite o NUIT" prefix={<GlobalOutlined />} />
            </Form.Item>
          </Col>
        </Row>
        <div className=" grid grid-cols-3 gap-5">
          
            
          
   
       
        
            <Form.Item
              name="capitalSocial"
              label="Capital Social"
              rules={[{ pattern: /^\d+(\.\d{1,2})?$/, message: "Insira um valor decimal válido para o capital social." }]}
            >
              <Input placeholder="Digite o capital social" prefix={<GlobalOutlined />} />
            </Form.Item>
        
            <Form.Item
              name="email"
              label="Email"
             
            >
              <Input placeholder="Digite o email" prefix={<MailOutlined />} />
            </Form.Item>
        
        </div>
      </Card>

      <Card
        title={<span><HomeOutlined /> Endereço</span>}
        bordered={false}
        style={{ marginBottom: 24, borderRadius: 8 }}
      >
        <Row gutter={24}>
          <Col span={8}>
            <Form.Item
              name="provincia"
              label="Província"
              rules={[{ required: true, message: "Por favor, selecione a província." }]}
            >
              <Select placeholder="Selecione a província">
                {provincias.map((provincia) => (
                  <Option key={provincia} value={provincia}>
                    {provincia}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="cidade"
              label="Cidade/Distrito"
              rules={[{ required: true, message: "Por favor, insira a cidade ou distrito." }]}
            >
              <Input placeholder="Digite a cidade ou distrito" prefix={<GlobalOutlined />} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col span={8}>
            <Form.Item
              name="bairro"
              label="Bairro/Avenida"
              rules={[{ required: true, message: "Por favor, insira o bairro ou avenida." }]}
            >
              <Input placeholder="Digite o bairro ou avenida" prefix={<HomeOutlined />} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="numero"
              label="Número"
            
            >
              <Input placeholder="Digite o número" maxLength={10} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="website"
              label="Website"
            >
              <Input placeholder="Digite o website" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card
        title={<span><PhoneOutlined /> Contatos</span>}
        bordered={false}
        style={{ marginBottom: 24, borderRadius: 8 }}
      >
         <div className=" grid grid-cols-2 gap-4 ">
            <Form.Item
              name="telefone1"
              label="Telefone 1"
            >
              <Input placeholder="Digite o website" />
            </Form.Item>
          
            <Form.Item
              name="telefone2"
              label="Telefone 2"
            >
              <Input placeholder="Digite o website" />
            </Form.Item>
            </div>
      </Card>

      <Card
        title={<span><BankOutlined /> Dados Bancários</span>}
        bordered={false}
        style={{ marginBottom: 24, borderRadius: 8 }}
      >
        <Row gutter={24}>
          <Col span={8}>
            <Form.Item
              name="banco"
              label="Banco"
             
            >
              <Input placeholder="Digite o nome do banco" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="numeroConta"
              label="Número da Conta"
       
            >
              <Input placeholder="Digite o número da conta" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="nib"
              label="NIB"
       
            >
              <Input placeholder="Digite o NIB" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col span={8}>
            <Form.Item
              name="iban"
              label="IBAN"
         
            >
              <Input placeholder="Digite o IBAN" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="swift"
              label="SWIFT"
            >
              <Input placeholder="Digite o código SWIFT" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="nuib"
              label="NUIB"
            >
              <Input placeholder="Digite o código SWIFT" />
            </Form.Item>
          </Col>
        </Row>
      </Card>
{/*
      <Card
        title={<span><GlobalOutlined /> Série de Trabalho</span>}
        bordered={false}
        style={{ marginBottom: 24, borderRadius: 8 }}
      >
        <Form.Item
          name="serieTrabalho"
          label="Série de Trabalho"
          initialValue="Default"
    
        >
          <Input placeholder="Digite a série de trabalho" />
        </Form.Item>
      </Card>
*/}
      <Divider style={{ margin: "24px 0" }} />

      
    </Form>
    </div>
  );
};

export default EmpresaForm;
