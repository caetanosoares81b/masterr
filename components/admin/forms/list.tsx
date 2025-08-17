"use client";
import { List, Avatar, Card, message, Button, Modal, Form, Input, Spin, Col, Divider, Row, Select, Space, Upload, Dropdown, Menu } from "antd";
import { jwtDecode } from "jwt-decode";
import {
  UploadOutlined,
  MailOutlined,
  HomeOutlined,
  BankOutlined,
  GlobalOutlined,
  PhoneOutlined,
  LoadingOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Empresa {
  logotipoUrl: any;
  id?: number;
  codigo: string;
  descricao: string;
  nuit: string;
  morada?: string;
  provincia?: string;
  cidade?: string;
  logotipoBase64?: string;
}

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
}

interface DecodedToken {
  id: number;
}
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
const ListagemEmpresas: React.FC = () => {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [empresaEditando, setEmpresaEditando] = useState<Empresa | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [form] = Form.useForm();
  const [userId, setUserId] = useState<number | null>(null);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
  const [fileList, setFileList] = useState<any[]>([]);
  const [telefones, setTelefones] = useState<string[]>([""]);
  const [logotipoUrl, setLogotipoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [codigo, setCodigo] = useState<string>("");

  const [loadingForm, setLoadingForm] = useState<boolean>(false);


  const router = useRouter();
  const carregarEmpresas = async () => {
    if (!userId) return;
    const token = localStorage.getItem("user");

    try {
      setCarregando(true);
      const response = await fetch(`${URL_BASE}/empresasporId/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao carregar empresas");
      }

      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setEmpresas(data);
      } else {
        message.info("Nenhuma empresa cadastrada.");
        setEmpresas([]);
      }
    } catch (error) {
      message.error("Não foi possível carregar as empresas. Tente novamente.");
      console.error("Erro ao carregar empresas:", error);
    } finally {
      setCarregando(false);
    }
  };

  const handleEditarEmpresa= async (values: EmpresaFormData) => {
    if (!empresaEditando) return;
      setLoadingForm(true);
      console.log(values)
      const novaEmpresa = {
        ...values,
        telefones,
        logotipoUrl,
        userId, // Inclui o userId no payload
      };
     console.log(novaEmpresa)
      try {
        const response = await fetch(`${URL_BASE}/empresas/${empresaEditando.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
           Authorization: `Bearer ${localStorage.getItem('user')}`,
            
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
        carregarEmpresas()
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
      const isSupportedType =
       file.type === "image/jpeg" || file.type === "image/jpg";
      if (!isSupportedType) {
        message.error("Apenas arquivos JPEG são permitidos.");
        return Upload.LIST_IGNORE;
      }
      return true;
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
    const navigateWithPreload = (path: string) => {
      setPageLoading(true); // Ativa o carregamento
      router.push(path);
    };
  const obterUserIdDoToken = () => {
    const token = localStorage.getItem("user");

    if (token) {
      try {
        const decoded = jwtDecode<DecodedToken>(token);
        setUserId(decoded.id);
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    } else {
      console.warn("Token não encontrado");
    }
  };

  const mostrarModalEdicao = (empresa: Empresa) => {
    setEmpresaEditando(empresa);
    form.setFieldsValue(empresa);
    setIsModalVisible(true);
  };

 
  const handleExcluirEmpresa = async (id: number) => {
    const token = localStorage.getItem("user");

    // Exibe o modal de confirmação
    Modal.confirm({
      title: "Tem certeza que deseja excluir esta empresa?",
      content: "Esta ação não pode ser desfeita. Todos os dados relacionados a esta empresa serão removidos.",
      okText: "Sim, excluir",
      cancelText: "Cancelar",
      onOk: async () => {
        try {
          const response = await fetch(`${URL_BASE}/empresas/${id}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Erro ao excluir a empresa");
          }

          message.success("Empresa excluída com sucesso!");
          carregarEmpresas();
        } catch (error) {
          message.error("Não foi possível excluir a empresa. Tente novamente.");
          console.error("Erro ao excluir a empresa:", error);
        }
      },
    });
  };

  const handleCancelar = () => {
    setIsModalVisible(false);
    setEmpresaEditando(null);
  };

  useEffect(() => {
    obterUserIdDoToken();
  }, []);

  useEffect(() => {
    if (userId) {
      carregarEmpresas();
    }
  }, [userId]);

  const menu = (empresa: Empresa) => (
    <Menu>
      <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => mostrarModalEdicao(empresa)}>
        Editar
      </Menu.Item>
      <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => handleExcluirEmpresa(empresa.id!)}>
        Excluir
      </Menu.Item>
    </Menu>
  );
  const handleCardClick = (empresa: Empresa) => {
    setPageLoading(true); // Ativa o loading
    localStorage.setItem("companyData", JSON.stringify(empresa));
    navigateWithPreload("/home");
  };
  return (
    <Card
      title="Empresas Cadastradas"
      bordered={false}
    >
      {carregando || pageLoading ? (
        <Spin
          tip={pageLoading ? "Redirecionando..." : "Carregando..."}
          style={{ display: "flex", justifyContent: "center", marginTop: 20}}
        />
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
        {empresas.map((empresa) => (
          <Col key={empresa.codigo} xs={24} sm={12} md={8} lg={6} style={{ padding: '15px' }}>
            <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
              <Card
                className="empresa-card transition-all hover:shadow-xl"
                hoverable
                style={{
                  width: '100%',
                  borderRadius: '10px', // Borda arredondada
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', // Sombras para um visual mais moderno
                  marginBottom: '15px',
                  cursor: 'pointer',
                  padding: '20px',
                  background: '#fff', // Fundo branco para o card
                  height: 'auto', // Altura automática com base no conteúdo
                }}
                cover={
                  <div style={{ position: 'relative' }}>
                    <img
                      alt={empresa.descricao}
                      src={empresa.logotipoUrl || "/placeholder.png"}
                      className="empresa-image"
                      style={{
                        width: '100%',   // Preenche toda a largura
                        height: '200px', // Define uma altura fixa para a imagem
                        objectFit: 'cover',  // Ajusta a imagem para cobrir a área sem distorcer
                        marginBottom: '15px',
                      }} // Ajuste da imagem para preencher toda a largura
                    />
                    {pageLoading && (
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '200px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        background: 'rgba(255, 255, 255, 0.8)',
                      }}>
                        <Spin tip="Redirecionando..." />
                      </div>
                    )}
                  </div>
                }
                onClick={() => handleCardClick(empresa)}  // A navegação só ocorre ao clicar no card
              >
                <Card.Meta
                  title={<span>{empresa.descricao}</span>}
                  description={`Código: ${empresa.codigo} | NUIT: ${empresa.nuit}`}
                  style={{ marginBottom: '10px' }}
                />
              </Card>
  
              {/* Menu fora da área clicável do card */}
              <Dropdown overlay={menu(empresa)} trigger={['click']} placement="bottomRight">
                <Button
                  icon={<MoreOutlined />}
                  type="link"
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: 10,
                    background: '#fff', // Fundo branco para o ícone de menu
                    borderRadius: '50%',
                    padding: '8px',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #ddd',
                  }}
                  onClick={(e) => e.stopPropagation()}  // Impede a navegação ao clicar no ícone de 3 pontos
                />
              </Dropdown>
            </div>
          </Col>
        ))}
      </div>
      )}

      <Modal
        title="Editar Empresa"
        visible={isModalVisible}
        onCancel={handleCancelar}
        onOk={() => form.submit()}
        width={1000}
      >
       <Form<EmpresaFormData>
      form={form}
      onFinish={handleEditarEmpresa }
      layout="vertical"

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
              rules={[{ required: false, message: "Por favor, insira a descrição da empresa." }]}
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
        <Row gutter={24}>
          <Col span={8}>
            <Form.Item
              name="logotipo"
              label="Logotipo"
              rules={[{ required: false, message: "Por favor, carregue o logotipo." }]}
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
          
          </Col>
          <Col span={8}>
            <Form.Item
              name="capitalSocial"
              label="Capital Social"
              rules={[{ pattern: /^\d+(\.\d{1,2})?$/, message: "Insira um valor decimal válido para o capital social." }]}
            >
              <Input placeholder="Digite o capital social" prefix={<GlobalOutlined />} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="email"
              label="Email"
              rules={[{ type: "email", message: "Por favor, insira um email válido." }]}
            >
              <Input placeholder="Digite o email" prefix={<MailOutlined />} />
            </Form.Item>
          </Col>
        </Row>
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
              rules={[{ required: false, message: "Por favor, selecione a província." }]}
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
              rules={[{ required: false, message: "Por favor, insira a cidade ou distrito." }]}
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
              rules={[{ required: false, message: "Por favor, insira o bairro ou avenida." }]}
            >
              <Input placeholder="Digite o bairro ou avenida" prefix={<HomeOutlined />} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="numero"
              label="Número"
              rules={[{ required: false, message: "Por favor, insira o número." }]}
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
              rules={[{ required: false, message: "Por favor, insira o nome do banco." }]}
            >
              <Input placeholder="Digite o nome do banco" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="numeroConta"
              label="Número da Conta"
              rules={[{ required: false, message: "Por favor, insira o número da conta." }]}
            >
              <Input placeholder="Digite o número da conta" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="nib"
              label="NIB"
              rules={[{ required: false, message: "Por favor, insira o NIB." }]}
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
              rules={[{ required: false, message: "Por favor, insira o IBAN." }]}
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
              <Input placeholder="Digite o código nuib" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Divider style={{ margin: "24px 0" }} />

      
    </Form>
      </Modal>
    </Card>
  );
};

export default ListagemEmpresas;
