"use client"

import {
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  InputNumber,
  Table,
  Space,
  message,
  Popconfirm,
  Row,
  Col,

  Menu,
  Dropdown,
} from 'antd';
import {
  SaveOutlined,
  PrinterOutlined,
  FileAddOutlined,
  EditOutlined,
  DeleteOutlined,
  DownOutlined,
} from '@ant-design/icons';
import {  useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import ErpLayout from '@/components/admin/erpl4tout';


const { Option } = Select;

interface Artigo {
  key: string;
  codigo: string;
  descricao: string;
  armazem: string;
  quantidade: number;
  precoUnitario: number;
}

interface Fornecedor {
  codigo: string;
  nome: string;
  morada: string;
  nuit: string;
}

const FormularioCompras = () => {
  const [documentType, setDocumentType] = useState<string | undefined>();
  const [numeroDocumento, setNumeroDocumento] = useState<string>('1001'); // Número automático
  const [serie, setSerie] = useState<string>('2023');
  const [dataEmissao] = useState<Dayjs>(dayjs());
  const [codigoFornecedor, setCodigoFornecedor] = useState<string>('');
  const [nomeFornecedor, setNomeFornecedor] = useState<string>('');
  const [moradaFornecedor, setMoradaFornecedor] = useState<string>('');
  const [nuitFornecedor, setNuitFornecedor] = useState<string>('');
  const [tipoPagamento, setTipoPagamento] = useState<string | undefined>();
  const [formaPagamento, setFormaPagamento] = useState<string | undefined>();
  const [localCarregamento, setLocalCarregamento] = useState<string>('');
  const [localDescarregamento, setLocalDescarregamento] = useState<string>('');
  const [moeda, setMoeda] = useState<string>('MT');
  const [taxaCambio, setTaxaCambio] = useState<number | undefined>();
  const [numeroDocumentoExterno, setNumeroDocumentoExterno] = useState<string>('');
  const [artigos, setArtigos] = useState<Artigo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);

  // Menu para "Outras Funções"
  const menu = (
    <Menu>
      <Menu.Item key="1">
        <Button type="text">Desbloquear</Button>
      </Menu.Item>
      <Menu.Item key="2">
        <Button type="text">Converter</Button>
      </Menu.Item>
      <Menu.Item key="3">
        <Button type="text">Estornar</Button>
      </Menu.Item>
    </Menu>
  );

  // Dados mock de fornecedores
  const fornecedores: Fornecedor[] = [
    { codigo: 'F001', nome: 'Fornecedor A', morada: 'Rua A', nuit: '123456789' },
    { codigo: 'F002', nome: 'Fornecedor B', morada: 'Rua B', nuit: '987654321' },
    // Adicione mais fornecedores conforme necessário
  ];

  // Função para lidar com a mudança do fornecedor
  const handleFornecedorChange = (value: string) => {
    setCodigoFornecedor(value);
    const fornecedor = fornecedores.find((f) => f.codigo === value);
    if (fornecedor) {
      setNomeFornecedor(fornecedor.nome);
      setMoradaFornecedor(fornecedor.morada);
      setNuitFornecedor(fornecedor.nuit);
    } else {
      setNomeFornecedor('');
      setMoradaFornecedor('');
      setNuitFornecedor('');
    }
  };

  // Função para adicionar um novo artigo
  const handleAddArtigo = () => {
    const newArtigo: Artigo = {
      key: (artigos.length + 1).toString(),
      codigo: '',
      descricao: '',
      armazem: '',
      quantidade: 0,
      precoUnitario: 0,
    };
    setArtigos([...artigos, newArtigo]);
    message.success('Artigo adicionado com sucesso!', 2);
  };

  // Função para remover um artigo
  const handleRemoveArtigo = (key: string) => {
    const filteredArtigos = artigos.filter((artigo) => artigo.key !== key);
    setArtigos(filteredArtigos);
    message.info('Artigo removido.', 2);
  };

  // Função para atualizar campos do artigo
  const handleArtigoChange = (key: string, field: keyof Artigo, value: any) => {
    const updatedArtigos = artigos.map((artigo) =>
      artigo.key === key ? { ...artigo, [field]: value } : artigo
    );
    setArtigos(updatedArtigos);
  };

  // Definição das colunas da tabela de artigos
  const columns = [
    {
      title: 'Artigo',
      dataIndex: 'codigo',
      key: 'codigo',
      render: (text: string, record: Artigo) => (
        <Input
          value={record.codigo}
          onChange={(e) => handleArtigoChange(record.key, 'codigo', e.target.value)}
          placeholder="Código do Artigo"
        />
      ),
    },
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
      render: (text: string, record: Artigo) => (
        <Input
          value={record.descricao}
          onChange={(e) => handleArtigoChange(record.key, 'descricao', e.target.value)}
          placeholder="Descrição do Artigo"
        />
      ),
    },
    {
      title: 'Armazém',
      dataIndex: 'armazem',
      key: 'armazem',
      render: (text: string, record: Artigo) => (
        <Select
          value={record.armazem}
          onChange={(value) => handleArtigoChange(record.key, 'armazem', value)}
          placeholder="Selecione o Armazém"
        >
          <Option value="armazem1">Armazém 1</Option>
          <Option value="armazem2">Armazém 2</Option>
          {/* Adicione mais opções conforme necessário */}
        </Select>
      ),
    },
    {
      title: 'Quantidade',
      dataIndex: 'quantidade',
      key: 'quantidade',
      render: (text: number, record: Artigo) => (
        <InputNumber
          value={record.quantidade}
          min={0}
          onChange={(value) => handleArtigoChange(record.key, 'quantidade', value)}
          placeholder="0"
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Preço Unitário',
      dataIndex: 'precoUnitario',
      key: 'precoUnitario',
      render: (text: number, record: Artigo) => (
        <InputNumber
          value={record.precoUnitario}
          min={0}
          formatter={(value) => `${value} ${moeda}`}
          parser={(value: string | undefined) => value ? parseFloat(value.replace(moeda, '').trim()) : 0}
          onChange={(value) => handleArtigoChange(record.key, 'precoUnitario', value)}
          placeholder="0.00"
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_: any, record: { key: string }) => (
        <Popconfirm
          title="Tem certeza que deseja remover?"
          onConfirm={() => handleRemoveArtigo(record.key)}
          okText="Sim"
          cancelText="Não"
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            Remover
          </Button>
        </Popconfirm>
      ),
    },
  ];

  // Lista de tipos de documento
  const tiposDocumento: string[] = [
    'V/Factura',
    'V/VD',
    'V/Factura/Recibo',
    'V/Guia de Marcha',
    'V/Nota de Credito',
    'V/Nota de Debito',
    'V/Encomenda',
  ];

  // Função para salvar o documento
  const handleSave = () => {
    // Lógica de salvamento
    message.success('Documento gravado com sucesso!', 2);
  };

  // Função para iniciar um novo documento
  const handleNewDocument = () => {
    // Resetar todos os campos
    setDocumentType(undefined);
    setNumeroDocumento('1001');
    setSerie('2023');
    setCodigoFornecedor('');
    setNomeFornecedor('');
    setMoradaFornecedor('');
    setNuitFornecedor('');
    setTipoPagamento(undefined);
    setFormaPagamento(undefined);
    setLocalCarregamento('');
    setLocalDescarregamento('');
    setMoeda('MT');
    setTaxaCambio(undefined);
    setNumeroDocumentoExterno('');
    setArtigos([]);
    message.info('Um novo documento foi iniciado.', 2);
  };

  // Função para imprimir o documento
  const handlePrint = () => {
    // Lógica de impressão
    message.info('Imprimindo documento...', 2);
  };

  // Função para salvar como rascunho
  const handleSaveAsDraft = () => {
    // Lógica para salvar como rascunho
    message.success('Documento salvo como rascunho!', 2);
  };

  return (
    <ErpLayout>
    <div className="erp-screen-container p-10 bg-white">
      <h1 className="text-2xl font-bold text-slate-950 mb-6">Formulário de Compras</h1>

      <Space className="erp-buttons" style={{ marginBottom: '20px' }}>
        <Button type="default" icon={<FileAddOutlined />} onClick={handleNewDocument}>
          Novo
        </Button>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={loading}
          onClick={handleSave}
        >
          Gravar
        </Button>
        <Button
          type="default"
          icon={<EditOutlined />}
          onClick={handleSaveAsDraft}
        >
          Rascunho
        </Button>
        <Button
          type="primary"
          icon={<PrinterOutlined />}
          loading={loading}
          onClick={() => { handleSave(); handlePrint(); }}
        >
          Gravar e Imprimir
        </Button>
        <Button
          type="default"
          icon={<PrinterOutlined />}
          onClick={handlePrint}
        >
          Imprimir
        </Button>
        <Dropdown overlay={menu}>
          <Button>
            Outras Funções <DownOutlined />
          </Button>
        </Dropdown>
      </Space>

      <Form layout="vertical" className="erp-form" style={{ marginBottom: '20px', padding: 20, background: '#fff', borderRadius: '8px' }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Tipo de Documento" required>
              <Select
                value={documentType}
                onChange={setDocumentType}
                placeholder="Selecione o tipo de documento"
              >
                {tiposDocumento.map((tipo) => (
                  <Option key={tipo} value={tipo}>
                    {tipo}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="Número do Documento" required>
              <Input
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value)}
                placeholder="Digite o número do documento"
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="Série">
              <Select
                value={serie}
                onChange={setSerie}
                placeholder="Selecione a série"
              >
                <Option value="2023">2023</Option>
                <Option value="2024">2024</Option>
                {/* Adicione mais opções conforme necessário */}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Código do Fornecedor">
              <Select
                value={codigoFornecedor}
                onChange={handleFornecedorChange}
                placeholder="Selecione o fornecedor"
              >
                {fornecedores.map((fornecedor) => (
                  <Option key={fornecedor.codigo} value={fornecedor.codigo}>
                    {fornecedor.codigo}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Nome do Fornecedor">
              <Input value={nomeFornecedor} disabled placeholder="Nome do Fornecedor" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Morada">
              <Input value={moradaFornecedor} disabled placeholder="Morada do Fornecedor" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Nuit">
              <Input value={nuitFornecedor} disabled placeholder="Nuit do Fornecedor" />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="Tipo de Pagamento">
              <Select
                value={tipoPagamento}
                onChange={setTipoPagamento}
                placeholder="Selecione o tipo de pagamento"
              >
                <Option value="À vista">À vista</Option>
                <Option value="Parcelado">Parcelado</Option>
                {/* Adicione mais opções conforme necessário */}
              </Select>
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="Forma de Pagamento">
              <Select
                value={formaPagamento}
                onChange={setFormaPagamento}
                placeholder="Selecione a forma de pagamento"
              >
                <Option value="Dinheiro">Dinheiro</Option>
                <Option value="Cheque">Cheque</Option>
                <Option value="Transferência">Transferência</Option>
                {/* Adicione mais opções conforme necessário */}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Local de Carregamento">
              <Input
                value={localCarregamento}
                onChange={(e) => setLocalCarregamento(e.target.value)}
                placeholder="Digite o local de carregamento"
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="Local de Descarregamento">
              <Input
                value={localDescarregamento}
                onChange={(e) => setLocalDescarregamento(e.target.value)}
                placeholder="Digite o local de descarregamento"
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item label="Data de Emissão">
              <DatePicker value={dataEmissao} format="DD/MM/YYYY" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Button
          type="dashed"
          onClick={handleAddArtigo}
          style={{ width: '20%', marginTop: '20px', marginBottom: 5 }}
          icon={<FileAddOutlined />}
        >
          Adicionar Artigo
        </Button>
        <Table
          dataSource={artigos}
          columns={columns}
          rowKey="key"
          pagination={false}
          bordered
          style={{ background: '#fff', borderRadius: '8px' }}
        />

        {/* Resumo do Documento */}
        <div style={{ marginTop: '20px' }}>
          <h3>Resumo do Documento</h3>
          <p>Mer./Serviço: {/* Implementar cálculo do total dos itens */}</p>
          <p>IVA: {/* Implementar cálculo do IVA */}</p>
          <p>Total: {/* Implementar cálculo do total + IVA */}</p>
        </div>

        <Row gutter={16} style={{ marginTop: '20px' }}>
          <Col span={8}>
            <Form.Item label="Moeda">
              <Select value={moeda} onChange={(value) => setMoeda(value)}>
                <Option value="MT">MT</Option>
                <Option value="USD">USD</Option>
              </Select>
            </Form.Item>
          </Col>
          {moeda === 'USD' && (
            <Col span={8}>
              <Form.Item label="Taxa de Câmbio">
                <InputNumber
                  value={taxaCambio}
                  onChange={(value:any) => setTaxaCambio(value)}
                  placeholder="Digite a taxa de câmbio"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          )}
          <Col span={8}>
            <Form.Item label="Número do Documento Externo">
              <Input
                value={numeroDocumentoExterno}
                onChange={(e) => setNumeroDocumentoExterno(e.target.value)}
                placeholder="Digite o número do documento externo"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
    </ErpLayout>
  );
};

export default FormularioCompras;
