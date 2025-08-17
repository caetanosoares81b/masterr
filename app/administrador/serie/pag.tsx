"use client";

import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import SerieForm from "./components/siriesForms";
import { Tabs, Modal, Button, List, Spin, Input, Form, message, Popconfirm } from "antd";
import { useEffect, useState } from "react";

import { SearchOutlined } from "@ant-design/icons";
import { jwtDecode } from "jwt-decode";

interface Serie {
  id: number;
  ano: number;
  descricao: string;
}

interface DecodedToken {
  id: number;
}

const SeriePage = () => {
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
  const [series, setSeries] = useState<Serie[]>([]);
  const [filteredSeries, setFilteredSeries] = useState<Serie[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editSerie, setEditSerie] = useState<Serie | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode<DecodedToken>(token);
      setUserId(decoded.id);
    }
  }, []);

  const fetchSeries = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const url = `${URL_BASE}/series/user/${userId}`;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setSeries(data);
      setFilteredSeries(data); // Inicializa `filteredSeries` com todas as séries
    } catch (error) {
      console.error("Erro ao buscar séries:", error);
      message.error("Erro ao carregar a lista de séries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchSeries();
    }
  }, [userId]);

  const handleEditClick = (serie: Serie) => {
    setEditSerie(serie);
    setIsEditModalOpen(true);
    form.setFieldsValue(serie);
  };

  const handleEditSave = async () => {
    try {
      const values = await form.validateFields();
      const updatedSerie = { ...editSerie, ...values };

      setLoading(true);
      const response = await fetch(`${URL_BASE}/series/${editSerie?.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(updatedSerie),
      });

      if (!response.ok) throw new Error("Erro ao atualizar a série");

      message.success("Série atualizada com sucesso!");
      setIsEditModalOpen(false);
      setEditSerie(null);
      fetchSeries();
    } catch (error) {
      message.error("Erro ao salvar as alterações. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditCancel = () => {
    setIsEditModalOpen(false);
    setEditSerie(null);
  };

  const handleDelete = async (serieId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`${URL_BASE}/series/${serieId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao deletar a série");

      message.success("Série excluída com sucesso!");
      fetchSeries();
    } catch (error) {
      message.error("Erro ao excluir a série. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    const filtered = series.filter((serie) =>
      serie.descricao.toLowerCase().includes(value.toLowerCase()) ||
      serie.ano.toString().includes(value)
    );
    setFilteredSeries(filtered);
  };

  return (
    <AdminLayout>
      <Tabs defaultActiveKey="1">
        <Tabs.TabPane tab="Criar Série" key="1">
          <SerieForm />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Lista de Séries" key="2">
          <Input.Search
            placeholder="Filtrar séries"
            allowClear
            enterButton={<SearchOutlined />}
            onSearch={handleSearch}
            style={{ marginBottom: 20 }}
          />
          {loading ? (
            <Spin />
          ) : (
            <List
              dataSource={filteredSeries}
              renderItem={(serie) => (
                <List.Item
                  actions={[
                    <Button type="link" onClick={() => handleEditClick(serie)}>
                      Editar
                    </Button>,
                    <Popconfirm
                      title="Tem certeza que deseja excluir esta série?"
                      onConfirm={() => handleDelete(serie.id)}
                      okText="Sim"
                      cancelText="Não"
                    >
                      <Button type="link" danger>
                        Excluir
                      </Button>
                    </Popconfirm>,
                  ]}
                >
                  <strong>Ano:</strong> {serie.ano} - <strong>Descrição:</strong> {serie.descricao}
                </List.Item>
              )}
            />
          )}
        </Tabs.TabPane>
      </Tabs>

      {/* Modal de Edição */}
      <Modal
        title="Editar Série"
        visible={isEditModalOpen}
        onOk={handleEditSave}
        onCancel={handleEditCancel}
        okText="Salvar"
        cancelText="Cancelar"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="ano"
            label="Ano da Série"
            rules={[{ required: true, message: "Por favor, insira o ano da série." }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="descricao"
            label="Descrição da Série"
            rules={[{ required: true, message: "Por favor, insira a descrição da série." }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </AdminLayout>
  );
};

export default SeriePage;
