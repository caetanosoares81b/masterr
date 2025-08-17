"use client";
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Upload, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import AdminLayout from '@/components/admin/layout';

const { Option } = Select;

interface User {
  key: number;
  name: string;
  email: string;
  role: string;
  status: string;
  username: string; // Dados de login
  password: string; // Dados de login
  cargo: string; // Cargo do usuário
  photo?: string; // Foto de perfil
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]); // Lista de usuários
  const [isModalVisible, setIsModalVisible] = useState(false); // Controle da visibilidade do modal
  const [editingUser, setEditingUser] = useState<User | null>(null); // Usuário sendo editado
  const [photoFile, setPhotoFile] = useState<any>(null); // Arquivo de foto de perfil

  // Recuperar os usuários salvos no localStorage na inicialização
  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    }
  }, []);

  // Função para salvar os dados no localStorage
  const saveUsersToLocalStorage = (updatedUsers: User[]) => {
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
  };

  // Função para abrir o modal para criação de novo usuário
  const openCreateModal = () => {
    setEditingUser(null); // Limpa o usuário em edição
    setIsModalVisible(true); // Exibe o modal
  };

  // Função para abrir o modal para edição de um usuário existente
  const openEditModal = (user: User) => {
    setEditingUser(user);
    setIsModalVisible(true);
  };

  // Função para deletar um usuário
  const deleteUser = (key: number) => {
    const updatedUsers = users.filter((user) => user.key !== key);
    saveUsersToLocalStorage(updatedUsers);
    message.success('Usuário deletado com sucesso!');
  };

  // Função para fechar o modal
  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // Função para salvar ou atualizar um usuário
  const handleSave = (values: any) => {
    const photoUrl = photoFile ? URL.createObjectURL(photoFile) : editingUser?.photo || ''; // Gerar URL da foto de perfil

    if (editingUser) {
      // Atualiza o usuário existente
      const updatedUsers = users.map((user) =>
        user.key === editingUser.key ? { ...user, ...values, photo: photoUrl } : user
      );
      saveUsersToLocalStorage(updatedUsers);
      message.success('Usuário atualizado com sucesso!');
    } else {
      // Adiciona um novo usuário
      const newUser: User = {
        key: users.length + 1,
        ...values,
        photo: photoUrl,
      };
      const updatedUsers = [...users, newUser];
      saveUsersToLocalStorage(updatedUsers);
      message.success('Usuário criado com sucesso!');
    }
    setIsModalVisible(false); // Fecha o modal após salvar
    setPhotoFile(null); // Limpa o arquivo de foto
  };

  // Função para manipular o upload de foto
  const handlePhotoUpload = (file: any) => {
    setPhotoFile(file);
    return false; // Evitar upload automático
  };

  return (
    <AdminLayout>
      <div style={{ padding: 24 }}>
        <h1>Gestão de Usuários</h1>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
          style={{ marginBottom: 16 }}
        >
          Novo Usuário
        </Button>

        <Table dataSource={users} rowKey="key">
          <Table.Column title="Nome" dataIndex="name" key="name" />
          <Table.Column title="Email" dataIndex="email" key="email" />
          <Table.Column title="Função" dataIndex="role" key="role" />
          <Table.Column title="Cargo" dataIndex="cargo" key="cargo" /> {/* Coluna para o cargo */}
          <Table.Column title="Status" dataIndex="status" key="status" />
          <Table.Column title="Foto" dataIndex="photo" key="photo" render={(text, user: User) => (
            user.photo ? <img src={user.photo} alt="foto de perfil" style={{ width: 40, borderRadius: '50%' }} /> : 'Sem foto'
          )} /> {/* Coluna para exibir a foto de perfil */}

          <Table.Column
            title="Ações"
            key="actions"
            render={(text, user: User) => (
              <>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => openEditModal(user)}
                  style={{ marginRight: 8 }}
                />
                <Button
                  icon={<DeleteOutlined />}
                  onClick={() => deleteUser(user.key)}
                  danger
                />
              </>
            )}
          />
        </Table>

        <Modal
          title={editingUser ? 'Editar Usuário' : 'Novo Usuário'}
          visible={isModalVisible}
          onCancel={handleCancel}
          footer={null}
        >
          <Form
            initialValues={editingUser || { name: '', email: '', role: '', status: 'Ativo', cargo: '', username: '', password: '' }}
            onFinish={handleSave}
            layout="vertical"
          >
            <Form.Item label="Nome" name="name" rules={[{ required: true, message: 'Insira o nome' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Insira o email' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Função" name="role" rules={[{ required: true, message: 'Selecione a função' }]}>
              <Select>
                <Option value="Admin">Admin</Option>
                <Option value="Editor">Editor</Option>
                <Option value="Viewer">Visualizador</Option>
              </Select>
            </Form.Item>
            <Form.Item label="Cargo" name="cargo" rules={[{ required: true, message: 'Insira o cargo' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Nome de Usuário" name="username" rules={[{ required: true, message: 'Insira o nome de usuário' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Senha" name="password" rules={[{ required: true, message: 'Insira a senha' }]}>
              <Input.Password />
            </Form.Item>
            <Form.Item label="Status" name="status">
              <Select>
                <Option value="Ativo">Ativo</Option>
                <Option value="Inativo">Inativo</Option>
              </Select>
            </Form.Item>
            <Form.Item label="Foto de Perfil" name="photo">
              <Upload beforeUpload={handlePhotoUpload} listType="picture">
                <Button icon={<UploadOutlined />}>Carregar Foto</Button>
              </Upload>
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                {editingUser ? 'Atualizar' : 'Criar'}
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default UserManagement;
