"use client";
import React, { useState, useEffect } from "react";
import { Card, Table, Button, Form, Input, Select, message, Divider, Typography, Spin, notification } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import MainLayout from "../layout";
import { jwtDecode } from "jwt-decode";

const { Title } = Typography;
const { Option } = Select;

interface DecodedToken {
  nome: string;
  id: string;
  empresa_id: string;
  empresa: any;
  plano: string | null;
}

const POSSettings: React.FC = () => {
  const [posData, setPosData] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [editingPOS, setEditingPOS] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
    const [printData, setPrintData] = useState<any | null>(null);
  const [activeMenu, setActiveMenu] = useState("POS");
  const BASE_URL = process.env.NEXT_PUBLIC_URL_BASE;
  const [form] = Form.useForm();

    useEffect(() => {
      const token = localStorage.getItem("user");
      const companyData = localStorage.getItem("companyData");
        if (token ) {
        try {
          const decodedUser: DecodedToken = jwtDecode(token) as DecodedToken;
          if (!decodedUser.plano) {

  console.log(decodedUser)
            setUser(decodedUser.nome);
            setUserId(decodedUser.id);
            setCompanyId(decodedUser.empresa_id);
            setPrintData(decodedUser.empresa)
            console.log(decodedUser.empresa.id)
            return;
          }
          if(companyData){
            
            const companyDataJson = JSON.parse(companyData);
            console.log("dados",companyDataJson)
            console.log(companyDataJson)

            setUserId(null);
            setUser("admin");
            setCompanyId(companyDataJson.id);
            setPrintData(companyDataJson);
            return;
          }
          
        } catch (error) {
          console.error("Erro ao decodificar o token:", error);
        }
      }
      
      
    }, []);

  // UseEffect para carregar o POS Data, apenas quando o companyId é obtido
  useEffect(() => {
      if (companyId) {
      setLoading(true);
      fetch(`${BASE_URL}/pos`)
        .then((response) => response.json())
        .then((data) => {
          setPosData(data);
        })
      .catch((error) => {
        message.error("Erro ao carregar POS.");
          console.error(error);
      })
       .finally(() => {
          setLoading(false);
       });
    }
  }, [companyId]);

    // UseEffect para carregar os utilizadores Data, apenas quando o companyId é obtido
  useEffect(() => {
    const token = localStorage.getItem("user");

      if(companyId){
        setLoading(true);

      fetch(`${BASE_URL}/utilizadores/${companyId}`, {
          headers: {
              Authorization: `Bearer ${token}`,
          },
          })
          .then((response) => response.json())
          .then((data) => {
            setUsers(data);
          })
          .catch((error) => {
            message.error("Erro ao carregar utilizadores.");
             console.error(error);
          })
           .finally(() => {
              setLoading(false);
          });
      }
   }, [companyId]);

  const handleAddPOS = (values: any) => {
    setLoading(true);
    if (editingPOS) {
      handleUpdatePOS(values);
    } else {
      handleCreatePOS(values);
    }
  };

  const handleCreatePOS = (values: any) => {
    setLoading(true);

    fetch(`${BASE_URL}/pos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("user")}`,
      },
      body: JSON.stringify({
        ...values,
        companyId,
        selectedUserId: values.users, // Envia apenas o ID do utilizador selecionado
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Falha ao criar POS");
        }
        return response.json();
      })
      .then((data) => {
         if (data?.data) {
           // Adiciona o novo POS à lista sem repetir o user id ou nome do user.
          setPosData((prevData) => [...prevData, data.data]);
          notification.success({
            message: "POS Adicionado",
            description: "POS foi adicionado com sucesso!",
          });
        } else {
          throw new Error("Dados inesperados recebidos.");
        }
      })
      .catch((error) => {
        notification.error({
          message: "Erro",
          description: error.message || "Erro ao adicionar POS.",
        });
        console.error(error);
      })
      .finally(() => {
          setLoading(false);
      });
  };

  const handleUpdatePOS = (values: any) => {
      setLoading(true);
      fetch(`${BASE_URL}/pos/${editingPOS.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user")}`,
        },
        body: JSON.stringify({
          ...values,
          companyId,
            selectedUserId: values.users, // Envia apenas o ID do utilizador selecionado
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          setPosData((prevData) =>
              prevData.map((pos) => (pos.id === editingPOS.id ? { ...pos, ...values } : pos))
          );
          notification.success({
            message: "POS Atualizado",
            description: "POS foi atualizado com sucesso!",
          });
          setEditingPOS(null);
          form.resetFields(); // Limpa os campos após a atualização
        })
         .catch((error) => {
          notification.error({
            message: "Erro",
            description: "Erro ao atualizar POS.",
          });
           console.error(error);
        })
        .finally(() => {
          setLoading(false);
        });
    };

  const handleDeletePOS = (id: string) => {
    setLoading(true);
    fetch(`${BASE_URL}/pos/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("user")}`,
      },
    })
      .then(() => {
        setPosData((prevData) => prevData.filter((pos) => pos.id !== id));
        notification.success({
          message: "POS Excluído",
          description: "POS foi excluído com sucesso!",
        });
      })
       .catch((error) => {
          notification.error({
            message: "Erro",
            description: "Erro ao excluir POS.",
          });
           console.error(error);
        })
      .finally(() => {
        setLoading(false);
      });
  };

     const getUserName = (userId: string) => {
        const user = users.find((user) => user.id === userId);
        return user ? user.nome : "Utilizador não encontrado";
    };


  const columns = [
    {
        title: "Código",
        dataIndex: "code",
        key: "code",
        sorter: (a: any, b: any) => a.code.localeCompare(b.code),
      },
      {
          title: "Nome",
          dataIndex: "name",
          key: "name",
          sorter: (a: any, b: any) => a.name.localeCompare(b.name),
      },
    {
        title: "Utilizadores",
        dataIndex: "selectedUserId",
        key: "users",
        render: (userId: string) => getUserName(userId),
    },
      { title: "Localização", dataIndex: "location", key: "location" },
    {
      title: "Ações",
      key: "actions",
      render: (text: any, record: any) => (
        <span>
          <Button onClick={() => setEditingPOS(record)} type="link">
            Editar
          </Button>
          <Button
            onClick={() => handleDeletePOS(record.id)}
            type="link"
            danger
          >
            Excluir
          </Button>
        </span>
      ),
    },
  ];

  useEffect(() => {
    if (editingPOS) {
      form.setFieldsValue({ ...editingPOS, users: editingPOS.selectedUserId });
    } else {
      form.resetFields();
    }
  }, [editingPOS, form]);

  return (
      <Card>
        <Title level={4}>Configurações de POS</Title>
        {loading ? (
          <Spin indicator={<LoadingOutlined spin />} />
        ) : (
          <Table
            dataSource={posData}
            columns={columns}
            pagination={false}
            rowKey="id"
          />
        )}
        <Divider />
        <Title level={5}>Adicionar/Editar POS</Title>
        <Form
          form={form}
          onFinish={handleAddPOS}
          layout="vertical"
        >
 <Button type="primary" htmlType="submit" loading={loading}>
            {editingPOS ? "Atualizar POS" : "Adicionar POS"}
          </Button>
          {editingPOS && (
            <Button
              style={{ marginLeft: "10px" }}
              onClick={() => setEditingPOS(null)}
            >
              Cancelar
            </Button>
          )}
            <div className=" grid grid-cols-2 gap-5 mt-6">
          <Form.Item
            label="Código"
            name="code"
            rules={[{ required: true, message: "Digite o código do POS" }]} >
            <Input />
          </Form.Item>
          <Form.Item
            label="Nome"
            name="name"
            rules={[{ required: true, message: "Digite o nome do POS" }]} >
            <Input />
          </Form.Item>
          <Form.Item
               label="Utilizadores"
               name="users"
                rules={[{ required: true, message: "Selecione os utilizadores" }]}
            >
            {loading ? <Spin size="small"/> : (
                <Select placeholder="Selecione um utilizador">
                    {Array.isArray(users) && users.map((user) => (
                        <Option key={user.id} value={user.id}>
                            {user.nome}
                        </Option>
                    ))}
                </Select>
            )}
          </Form.Item>
          <Form.Item
            label="Localização"
            name="location"
            rules={[{ required: true, message: "Digite a localização do POS" }]} >
            <Input />
          </Form.Item>
          </div>
        </Form>
      </Card>
  );
};

export default POSSettings;