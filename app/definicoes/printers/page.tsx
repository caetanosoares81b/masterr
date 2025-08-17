"use client"
import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import MainLayout from '../layout';

const { Option } = Select;

interface Printer {
  id: number;
  name: string;
  location: string;
  type: string;
}

const PrinterConfig: React.FC = () => {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingPrinter, setEditingPrinter] = useState<Printer | null>(null);
  const [activeMenu, setActiveMenu] = useState("users");
  const [form] = Form.useForm();

  // Fetch printers from the backend
  const fetchPrinters = async () => {
    try {
      const response = await fetch('/api/printers');
      if (!response.ok) {
        throw new Error('Erro ao carregar impressoras.');
      }
      const data = await response.json();
      setPrinters(data);
    } catch (error) {
      message.error('Erro ao carregar impressoras.');
    }
  };

  useEffect(() => {
    fetchPrinters();
  }, []);

  const handleAddOrEdit = async (values: Printer) => {
    try {
      const url = editingPrinter ? `/api/printers/${editingPrinter.id}` : '/api/printers';
      const method = editingPrinter ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error(editingPrinter ? 'Erro ao atualizar impressora.' : 'Erro ao adicionar impressora.');
      }

      const successMessage = editingPrinter
        ? 'Impressora atualizada com sucesso.'
        : 'Impressora adicionada com sucesso.';
      message.success(successMessage);

      fetchPrinters();
      setIsModalVisible(false);
      setEditingPrinter(null);
      form.resetFields();
    } catch (error) {
      message.error('Erro ao salvar impressora.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/printers/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Erro ao excluir impressora.');
      }
      message.success('Impressora excluída com sucesso.');
      fetchPrinters();
    } catch (error) {
      message.error('Erro ao excluir impressora.');
    }
  };

  const columns = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Localização',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: 'Ações',
      key: 'actions',
      render: (_: any, record: Printer) => (
        <>
          <Button
            type="link"
            onClick={() => {
              setEditingPrinter(record);
              setIsModalVisible(true);
              form.setFieldsValue(record);
            }}
          >
            Editar
          </Button>
          <Popconfirm
            title="Deseja excluir esta impressora?"
            onConfirm={() => handleDelete(record.id)}
            okText="Sim"
            cancelText="Não"
          >
            <Button type="link" danger>
              Excluir
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <MainLayout activeMenu={activeMenu} onMenuClick={setActiveMenu}>
      <div>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Adicionar Impressora
        </Button>
        <Table columns={columns} dataSource={printers} rowKey="id" />

        <Modal
          title={editingPrinter ? 'Editar Impressora' : 'Adicionar Impressora'}
          visible={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            setEditingPrinter(null);
            form.resetFields();
          }}
          onOk={() => form.submit()}
        >
          <Form form={form} onFinish={handleAddOrEdit}>
            <Form.Item
              name="name"
              label="Nome"
              rules={[{ required: true, message: 'Insira o nome da impressora.' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="location"
              label="Localização"
              rules={[{ required: true, message: 'Insira a localização.' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="type"
              label="Tipo"
              rules={[{ required: true, message: 'Selecione o tipo.' }]}
            >
              <Select>
                <Option value="Laser">Laser</Option>
                <Option value="Jato de Tinta">Jato de Tinta</Option>
                <Option value="Térmica">Térmica</Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default PrinterConfig;
