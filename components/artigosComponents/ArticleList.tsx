// src/components/ArticleList.tsx

import React, { useState, useEffect } from 'react';
import { Table, Button, Space, message, Spin, Modal } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import ArticleEditForm from './ArticleEditForm';
import { jwtDecode } from 'jwt-decode';


interface DecodedToken {
  id: string;
}

interface ComposedArticle {
  code: string;
  description: string;
  quantity: number;
}

interface Article {
  codigo: string;
  descricao: string;
  preco_venda: number;
  preco_compra: number;
  tipo_artigo: string;
  codigo_armazem: string;
  medida: string;
  codigo_familia: string;
  codigo_subfamilia: string;
  estoque_minimo: number;
  estoque_maximo: number;
  estoque_reposicao: number;
  id_usuario: number;
  idfamilia: number;
  idarmazem: number;
  idsubfamilia: number;
  data_lote?: string; // ISO string
  descricao_lote?: string;
  foto?: string;
  composedArticles?: ComposedArticle[];
  barcodes?: string[];
  fornecedorCodes?: string[];
}

const ArticleList: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
const URL_BASE='https://csapi-v01.onrender.com'
  // Buscar userId a partir do token JWT armazenado no localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Token não encontrado no localStorage.");
      return;
    }

    try {
      const decoded = jwtDecode<DecodedToken>(token);
      if (decoded && decoded.id) {
        setUserId(Number(decoded.id));
      } else {
        console.error("O token JWT não contém um user_id válido.");
      }
    } catch (error) {
      console.error("Erro ao decodificar o token JWT:", error);
    }
  }, []);

  // Função para buscar artigos do backend
  const fetchArticles = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/artigos?userId=${userId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        const data: Article[] = await response.json();
        setArticles(data);
      } else {
        throw new Error('Erro ao carregar os artigos');
      }
    } catch (error: any) {
      console.error(error);
      message.error('Erro ao carregar os artigos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchArticles();
  }, [userId]);

  // Função para abrir o modal de edição
  const handleEdit = (article: Article) => {
    setSelectedArticle(article);

  };

  // Função para fechar o modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setSelectedArticle(null);
  };

  // Função para atualizar a lista de artigos após a edição
  const handleUpdate = () => {
    fetchArticles();
    setIsModalVisible(false);
    setSelectedArticle(null);
  };

  // Função para deletar um artigo
  const handleDelete = async (codigo: string) => {
    try {
      const response = await fetch(`${URL_BASE}/artigos/${codigo}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        message.success('Artigo deletado com sucesso!');
        fetchArticles();
      } else {
        throw new Error('Erro ao deletar o artigo');
      }
    } catch (error: any) {
      console.error(error);
      message.error('Erro ao deletar o artigo');
    }
  };

  // Definição das colunas da tabela
  const columns = [
    {
      title: 'Código',
      dataIndex: 'codigo',
      key: 'codigo',
    },
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
      render: (text: string) => (text && text.length > 20 ? `${text.substring(0, 20)}...` : text),
    },

    {
      title: 'Ações',
      key: 'acoes',
      render: (_: any, record: Article) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Editar
          </Button>
          <Button
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.codigo)}
            danger
          >
            Apagar
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className='w-full relative flex justify-center items-center'>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Spin tip="Carregando artigos..." size="large" />
        </div>
      ) : (
        <Table
          style={{ width: '20px', zIndex: 0 }}
          columns={columns}
          dataSource={articles}
          rowKey="codigo"
          pagination={{ pageSize: 10 }}
        />
      )}

      <Modal
        title="Editar Artigo"
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={1200}
        destroyOnClose
      >
        {selectedArticle && (
          <ArticleEditForm
            initialArticle={selectedArticle}
            onCancel={handleCancel}
            onUpdate={handleUpdate}
          />
        )}
      </Modal>
    </div>
  );
};

export default ArticleList;
