import React, { useState } from 'react';
import { Tabs, Table, Button, Modal, Form, Input, InputNumber, Space, Select, message, notification } from 'antd';
import type { ColumnsType } from 'antd/es/table';

const { TabPane } = Tabs;
const { Option } = Select;

interface Artigo {
  key: string;
  codigo: string;
  descricao: string;
  stock: number;
  preco: number;
}

interface Armazem {
  key: string;
  codigo: string;
  nome: string;
}

interface Movimento {
  key: string;
  tipo: string;
  artigo: string;
  quantidade: number;
  armazem: string;
  armazemDestino?: string; // Para transferências
}

const InventarioForm: React.FC = () => {
  // Estado para Artigos
  const [artigos, setArtigos] = useState<Artigo[]>([
    { key: '1', codigo: 'A001', descricao: 'Parafuso', stock: 100, preco: 0.5 },
    { key: '2', codigo: 'A002', descricao: 'Porca', stock: 200, preco: 0.2 },
  ]);
  const [editingArtigo, setEditingArtigo] = useState<Artigo | null>(null);
  const [isArtigoModalVisible, setIsArtigoModalVisible] = useState(false);

  // Estado para Armazéns
  const [armazens, setArmazens] = useState<Armazem[]>([
    { key: '1', codigo: 'W001', nome: 'Armazém Central' },
    { key: '2', codigo: 'W002', nome: 'Armazém Secundário' },
  ]);
  const [editingArmazem, setEditingArmazem] = useState<Armazem | null>(null);
  const [isArmazemModalVisible, setIsArmazemModalVisible] = useState(false);

  // Estado para Movimentações
  const [movimentos, setMovimentos] = useState<Movimento[]>([]);
  const [isMovimentoModalVisible, setIsMovimentoModalVisible] = useState(false);

  // Funções para Artigos
  const handleAddEditArtigo = (values: Omit<Artigo, 'key'>) => {
    if (editingArtigo) {
      setArtigos(
        artigos.map((item) =>
          item.key === editingArtigo.key ? { ...values, key: editingArtigo.key } : item
        )
      );
    } else {
      const newKey = (artigos.length + 1).toString();
      setArtigos([...artigos, { ...values, key: newKey }]);
    }
    setIsArtigoModalVisible(false);
    setEditingArtigo(null);
  };

  const handleDeleteArtigo = (key: string) => setArtigos(artigos.filter((item) => item.key !== key));

  // Funções para Armazéns
  const handleAddEditArmazem = (values: Omit<Armazem, 'key'>) => {
    if (editingArmazem) {
      setArmazens(
        armazens.map((item) =>
          item.key === editingArmazem.key ? { ...values, key: editingArmazem.key } : item
        )
      );
    } else {
      const newKey = (armazens.length + 1).toString();
      setArmazens([...armazens, { ...values, key: newKey }]);
    }
    setIsArmazemModalVisible(false);
    setEditingArmazem(null);
  };

  const handleDeleteArmazem = (key: string) => setArmazens(armazens.filter((item) => item.key !== key));

  // Funções para Movimentações
  const handleAddMovimento = (values: Omit<Movimento, 'key'>) => {
    // Verificação de estoque antes da movimentação
    const artigo = artigos.find((a) => a.descricao === values.artigo);
    if (values.tipo === 'Saída' && artigo && artigo.stock < values.quantidade) {
      message.error('Estoque insuficiente!');
      return;
    }

    // Atualiza o estoque de artigos após a movimentação
    setArtigos(
      artigos.map((a) =>
        a.descricao === values.artigo
          ? { ...a, stock: a.stock + (values.tipo === 'Entrada' ? values.quantidade : -values.quantidade) }
          : a
      )
    );

    // Adicionar movimentação
    const newKey = (movimentos.length + 1).toString();
    setMovimentos([...movimentos, { ...values, key: newKey }]);
    setIsMovimentoModalVisible(false);

    notification.success({ message: 'Movimentação registrada com sucesso!' });
  };

  // Colunas das tabelas
  const artigoColumns: ColumnsType<Artigo> = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao' },
    { title: 'Stock', dataIndex: 'stock', key: 'stock' },
    { title: 'Preço (MZN)', dataIndex: 'preco', key: 'preco', render: (preco) => preco.toFixed(2) },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, record) => (
        <Space>
          <Button onClick={() => { setEditingArtigo(record); setIsArtigoModalVisible(true); }}>Editar</Button>
          <Button danger onClick={() => handleDeleteArtigo(record.key)}>Excluir</Button>
        </Space>
      ),
    },
  ];

  const armazemColumns: ColumnsType<Armazem> = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Nome', dataIndex: 'nome', key: 'nome' },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, record) => (
        <Space>
          <Button onClick={() => { setEditingArmazem(record); setIsArmazemModalVisible(true); }}>Editar</Button>
          <Button danger onClick={() => handleDeleteArmazem(record.key)}>Excluir</Button>
        </Space>
      ),
    },
  ];

  const movimentoColumns: ColumnsType<Movimento> = [
    { title: 'Tipo', dataIndex: 'tipo', key: 'tipo' },
    { title: 'Artigo', dataIndex: 'artigo', key: 'artigo' },
    { title: 'Quantidade', dataIndex: 'quantidade', key: 'quantidade' },
    { title: 'Armazém', dataIndex: 'armazem', key: 'armazem' },
    { title: 'Armazém Destino', dataIndex: 'armazemDestino', key: 'armazemDestino' },
  ];

  // Relatório de Estoque
  const totalEstoque = artigos.reduce((acc, item) => acc + item.stock * item.preco, 0);

  return (
    <div style={{ padding: 20 }}>
      <h1>Gestão de Inventários</h1>
      <Tabs defaultActiveKey="1">
        {/* Aba de Artigos */}
        <TabPane tab="Artigos" key="1">
          <Button type="primary" onClick={() => setIsArtigoModalVisible(true)} style={{ marginBottom: 16 }}>
            Adicionar Artigo
          </Button>
          <Table dataSource={artigos} columns={artigoColumns} rowKey="key" />
        </TabPane>

        {/* Aba de Armazéns */}
        <TabPane tab="Armazéns" key="2">
          <Button type="primary" onClick={() => setIsArmazemModalVisible(true)} style={{ marginBottom: 16 }}>
            Adicionar Armazém
          </Button>
          <Table dataSource={armazens} columns={armazemColumns} rowKey="key" />
        </TabPane>

        {/* Aba de Movimentações */}
        <TabPane tab="Movimentações" key="3">
          <Button type="primary" onClick={() => setIsMovimentoModalVisible(true)} style={{ marginBottom: 16 }}>
            Registrar Movimentação
          </Button>
          <Table dataSource={movimentos} columns={movimentoColumns} rowKey="key" />
        </TabPane>

        {/* Aba de Relatórios */}
        <TabPane tab="Relatórios" key="4">
          <p>Total de Artigos: {artigos.length}</p>
          <p>Valor Total do Estoque: MZN {totalEstoque.toFixed(2)}</p>
        </TabPane>
      </Tabs>

      {/* Modais */}
      {/* Modal de Artigos */}
      <Modal
        title={editingArtigo ? 'Editar Artigo' : 'Adicionar Artigo'}
        visible={isArtigoModalVisible}
        onCancel={() => { setIsArtigoModalVisible(false); setEditingArtigo(null); }}
        footer={null}
      >
        <Form layout="vertical" initialValues={editingArtigo || undefined} onFinish={handleAddEditArtigo}>
          <Form.Item name="codigo" label="Código" rules={[{ required: true, message: 'Por favor, insira o código!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="descricao" label="Descrição" rules={[{ required: true, message: 'Por favor, insira a descrição!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="stock" label="Stock" rules={[{ required: true, message: 'Por favor, insira o estoque!' }]}>
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="preco" label="Preço" rules={[{ required: true, message: 'Por favor, insira o preço!' }]}>
            <InputNumber min={0} step={0.01} />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {editingArtigo ? 'Salvar' : 'Adicionar'}
          </Button>
        </Form>
      </Modal>

      {/* Modal de Armazéns */}
      <Modal
        title={editingArmazem ? 'Editar Armazém' : 'Adicionar Armazém'}
        visible={isArmazemModalVisible}
        onCancel={() => { setIsArmazemModalVisible(false); setEditingArmazem(null); }}
        footer={null}
      >
        <Form layout="vertical" initialValues={editingArmazem || undefined} onFinish={handleAddEditArmazem}>
          <Form.Item name="codigo" label="Código" rules={[{ required: true, message: 'Por favor, insira o código!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nome" label="Nome" rules={[{ required: true, message: 'Por favor, insira o nome!' }]}>
            <Input />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {editingArmazem ? 'Salvar' : 'Adicionar'}
          </Button>
        </Form>
      </Modal>

      {/* Modal de Movimentações */}
      <Modal
        title="Registrar Movimentação"
        visible={isMovimentoModalVisible}
        onCancel={() => setIsMovimentoModalVisible(false)}
        footer={null}
      >
        <Form layout="vertical" onFinish={handleAddMovimento}>
          <Form.Item name="tipo" label="Tipo de Movimentação" rules={[{ required: true }]}>
            <Select>
              <Option value="Entrada">Entrada</Option>
              <Option value="Saída">Saída</Option>
              <Option value="Transferência">Transferência</Option>
            </Select>
          </Form.Item>
          <Form.Item name="artigo" label="Artigo" rules={[{ required: true }]}>
            <Select>
              {artigos.map((artigo) => (
                <Option key={artigo.key} value={artigo.descricao}>{artigo.descricao}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="quantidade" label="Quantidade" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="armazem" label="Armazém" rules={[{ required: true }]}>
            <Select>
              {armazens.map((armazem) => (
                <Option key={armazem.key} value={armazem.nome}>{armazem.nome}</Option>
              ))}
            </Select>
          </Form.Item>
          {/** Apenas para transferências */}
          <Form.Item name="armazemDestino" label="Armazém Destino" rules={[{ required: false }]}>
            <Select disabled={!isMovimentoModalVisible || !['Transferência'].includes('tipo')}>
              {armazens.map((armazem) => (
                <Option key={armazem.key} value={armazem.nome}>{armazem.nome}</Option>
              ))}
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit">Registrar</Button>
        </Form>
      </Modal>
    </div>
  );
};

export default InventarioForm;
