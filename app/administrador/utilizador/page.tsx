"use client";
import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import UtilizadorForm from "./components/forms";
import { Tabs, message, Input, Button, Select, Table, Space, Modal, Form, Divider, Card, Checkbox, Col, Row } from "antd";
import { useEffect, useState } from "react";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { decode } from "jsonwebtoken";


const { Option } = Select;

interface Utilizador {
  id: number;
  nome: string;
  email: string;
  posicao: string;
  codigoEmpresa: string;
}

interface MyJwtPayload extends JwtPayload {
  empresa?: any;
}

interface DecodedToken {
    empresa_id(empresa_id: any): unknown;
    plano: any;
    empresa: any
    id: number;
    // add permission for utilizadores
    permission?: {
      usuarios?: {
        create: boolean;
        edit: boolean;
        view: boolean;
      }
    }
}
interface Empresa {
  id: number;
  descricao: string;
}
const posicoes = ["Supervisor", "Vendedor"];
const modulosDisponiveis = ["POS", "ERP", "Administrador", "Definicoes"];

const UtilizadorPage = () => {
  const [utilizadores, setUtilizadores] = useState<Utilizador[]>([]);
  const [filteredUtilizadores, setFilteredUtilizadores] = useState<Utilizador[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUtilizador, setEditingUtilizador] = useState<Utilizador | null>(null);
  const [form] = Form.useForm();
  const [userId, setUserId] = useState<number | null>(null);
  const [companyId, setCompanyId] = useState<any>();
  // new state for creation permission:
  const [permissionCreate, setPermissionCreate] = useState<boolean>(false);
  const [permissionEdit, setPermissionEdit] = useState<boolean>(false);
  const [permissionView, setPermissionView] = useState<boolean>(false);

  const [selectedEmpresas, setSelectedEmpresas] = useState<string[]>([]);
  const [empresasDisponiveis, setEmpresasDisponiveis] = useState<Empresa[]>([]);
  const [posicaoSelecionada, setPosicaoSelecionada] = useState<string | null>(null);
  
  const [loadingForm, setLoadingForm] = useState<boolean>(false);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE


  const handleDelete = async (record: Utilizador) => {
    try {
      const response = await fetch(`${URL_BASE}/utilizadores/${record.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
  
      if (!response.ok) throw new Error("Erro ao remover o utilizador");
  
      message.success("Utilizador removido com sucesso!");
      fetchUtilizadores(companyId); // Atualiza a lista após a exclusão
    } catch (error) {
      console.error("Erro ao remover utilizador:", error);
      message.error("Erro ao remover o utilizador.");
    }
};
    useEffect(() => {
          const token = localStorage.getItem("user");
           const companyData = localStorage.getItem("companyData");
          if (token ) {
            try {
              const decodedUser: DecodedToken = decode(token) as DecodedToken;
              
              // set permissionCreate if available
              if(decodedUser.permission?.usuarios){
                setPermissionCreate(decodedUser.permission.usuarios.create);
                setPermissionEdit(decodedUser.permission.usuarios.edit);
                setPermissionView(decodedUser.permission.usuarios.view);
              }

              if (!decodedUser.plano) {
    
      console.log(decodedUser)
                
            setUserId(decodedUser.id);
            setCompanyId(decodedUser.empresa_id);
       
            fetchUtilizadores(decodedUser.empresa.id)
    
                console.log(decodedUser.empresa.id)
                return;
              
              }
              if(companyData){
                
                const companyDataJson = JSON.parse(companyData);
                console.log("dados",companyDataJson)
                console.log(companyDataJson)
    
                setUserId(null);
                setPermissionCreate(true);
                setPermissionEdit(true);
                setPermissionView(true);
            console.log("empresa",companyDataJson)
        
                setCompanyId(companyDataJson.id);
                fetchUtilizadores(companyDataJson.id)
                return;
              }
              
            } catch (error) {
              console.error("Erro ao decodificar o token:", error);
            }
          }
      
      
        }, [companyId]);

  // Função para buscar os utilizadores associados ao user_id do token
  const fetchUtilizadores = async (id:any) => {
    try {
      const response = await fetch(`${URL_BASE}/listUser/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("user")}`,
        },
      });
   
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ao buscar os utilizadores: ${errorText}`);
      }
   
      const json = await response.json();
   
      if(json.success){
        console.log("Response",json.data)
       const arayyData= Array.isArray(json.data)?json.data : [json.data];
       setUtilizadores(arayyData);
       setFilteredUtilizadores(arayyData);
       return;
      }
      throw new Error("Erro ao buscar os utilizadores");
   
    } catch (error) {
      console.error("Erro ao buscar utilizadores:", error);
      throw error; // rethrow to handle in component
    }
   };
 

  console.log("Renderizando UtilizadorPage com utilizadores:", filteredUtilizadores);

  // Função para aplicar filtros na lista de utilizadores
  const handleFilterChange = (values: any) => {
    const { nome, email, posicao } = values;
    const filtered = utilizadores.filter((utilizador) => {
      return (
        (!nome || utilizador.nome.toLowerCase().includes(nome.toLowerCase())) &&
        (!email || utilizador.email.toLowerCase().includes(email.toLowerCase())) &&
        (!posicao || utilizador.posicao === posicao)
      );
    });
    setFilteredUtilizadores(filtered);
  };

  // Função para exibir o modal de edição
  const showEditModal = (utilizador: Utilizador) => {
    setEditingUtilizador(utilizador);
    setIsModalVisible(true);
    form.setFieldsValue(utilizador);
  };

  // Função para salvar as alterações de edição
  const handleEditSave = async () => {
    if (!permissionCreate) {
      message.error("Você não tem permissão para criar/editar este utilizador.");
      return;
    }
  
    if (!editingUtilizador) return;
  
    try {
      const updatedUtilizador = form.getFieldsValue();
      const response = await fetch(`${URL_BASE}/utilizadores/${editingUtilizador.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("user") || ""}`,
        },
        body: JSON.stringify(updatedUtilizador),
      });
  
      if (!response.ok) throw new Error("Erro ao atualizar o utilizador");
  
      message.success("Utilizador atualizado com sucesso!");
      setIsModalVisible(false);
      fetchUtilizadores(companyId); // Atualiza a lista após a edição
    } catch (error) {
      console.error("Erro ao atualizar utilizador:", error);
      message.error("Erro ao atualizar o utilizador.");
    }
  };

  const Delete = async (record:Utilizador) => {
    if (!editingUtilizador) return;

    try {
      const updatedUtilizador = form.getFieldsValue();
      const response = await fetch(`${URL_BASE}/utilizadores/${record.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("user") || ""}`,
        },
       
      });

      if (!response.ok) throw new Error("Erro ao Remover o utilizador");

      message.success("Utilizador Removido com sucesso!");
      setIsModalVisible(false);
      fetchUtilizadores(companyId); // Atualiza a lista após a edição
    } catch (error) {
      console.error("Erro ao atualizar utilizador:", error);
      message.error("Erro ao atualizar o utilizador.");
    }
  };
  // Configuração das colunas da tabela
  const columns = [
    {
      title: "Nome",
      dataIndex: "nome",
      key: "nome",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Posição",
      dataIndex: "posicao",
      key: "posicao",
    },
  
    {
      title: "Ações",
      key: "acoes",
      render: (text: any, record: Utilizador) => (
        <div>
 <Button type="link" onClick={() => showEditModal(record)} disabled={!permissionEdit}>
          Editar
        </Button>
        <Button type="link" onClick={() => handleDelete(record)} disabled={!permissionCreate}>
        Remover
      </Button>
        </div>
       
      ),
    },
  ];
  const handleEmpresaChange = (checkedValues: any) => {
    setSelectedEmpresas(checkedValues);
  };

  const handleNovaEmpresa = () => {

  };
  const handlePosicaoChange = (value: string) => {
    setPosicaoSelecionada(value);
    form.setFieldsValue({ modulos: [] });
  };

  return (
    <AdminLayout>
      <h1 style={{ textAlign: "center", marginBottom: 24 }}>Gestão de Utilizadores</h1>

      <Tabs defaultActiveKey="1">
        {/* Disable o tab de criação se o create for false */}
        <Tabs.TabPane tab="Criar Utilizador" key="1" disabled={!permissionCreate}>
          <UtilizadorForm />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Listagem de Utilizadores" key="2">
          <Space style={{ marginBottom: 16 }}>
            <Input
              placeholder="Nome"
              onChange={(e) => handleFilterChange({ nome: e.target.value })}
            />
            <Input
              placeholder="Email"
              onChange={(e) => handleFilterChange({ email: e.target.value })}
            />
            <Select
              placeholder="Posição"
              style={{ width: 120 }}
              onChange={(value) => handleFilterChange({ posicao: value })}
              allowClear
            >
              <Option value="supervisor">Supervisor</Option>
              <Option value="vendedor">Vendedor</Option>
              <Option value="supervisor">Gestor Geral</Option>
              <Option value="vendedor">Gestor Financeiro</Option>
              <Option value="supervisor">Gestor de Armazem</Option>
              <Option value="vendedor">Gestor de Vendas</Option>
            </Select>
            <Button onClick={() => setFilteredUtilizadores(utilizadores)}>Limpar Filtros</Button>
          </Space>
          <Table
            columns={columns}
            dataSource={filteredUtilizadores}
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        </Tabs.TabPane>
      </Tabs>

      {/* Modal de Edição */}
      <Modal
        title="Editar Utilizador"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={handleEditSave}
        width={600}
      >
       <Form
      form={form}
      onFinish={handleEditSave}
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
        <Button 
  type="primary" 
  htmlType="submit" 
  style={{ width: 200 }} 
  loading={loadingForm} 
  disabled={!permissionCreate}
>
  Salvar
</Button>
        <Button htmlType="button" onClick={() => form.resetFields()} style={{ width: 200 }}>
          Limpar
        </Button>
      </Space>
      <Divider/>
      <Card title="Informações do Utilizador" bordered={false} style={{ marginBottom: 24 }}>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="codigo" label="Código do Utilizador" rules={[{ required: true }]}>
              <Input placeholder="Código automático do utilizador"  />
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
              { 
                required: true, 
                message: "Por favor, insira o seu e-mail!" 
              },
              {
                type: 'email',
                message: 'Por favor, insira um e-mail válido!',
              }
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
          <Col span={12}>
            <Form.Item name="modulos" label="Módulos">
              <Checkbox.Group>
                <Row>
                  {modulosDisponiveis.map((modulo) => {
                    const isDisabled =
                      (posicaoSelecionada === "Supervisor" && modulo === "Administrador") ||
                      (posicaoSelecionada === "Vendedor" && (modulo === "Administrador" || modulo === "ERP"));

                    return (
                      <Col span={12} key={modulo}>
                        <Checkbox value={modulo} disabled={isDisabled}>
                          {modulo}
                        </Checkbox>
                      </Col>
                    );
                  })}
                </Row>
              </Checkbox.Group>
            </Form.Item>
          </Col>
        </Row>
      </Card>

      

      <Divider />

    </Form>
      </Modal>
    </AdminLayout>
  );
};

export default UtilizadorPage;