"use client"

import React, { useState, useEffect } from 'react';
import {
  Button,
  Table,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  Space,
  notification,
  Popconfirm,
  Spin,
  Row,
  Col,
  Switch,
  message,
} from 'antd';
import { SaveOutlined, FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons';
import ErpLayout from '@/components/admin/erpl4tout';
import moment from 'moment';
import * as XLSX from 'xlsx';
import 'jspdf-autotable';
import { saveAs } from 'file-saver'; 
import * as ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Empresa } from '@/components/types/companyType';
import { jwtDecode } from 'jwt-decode';
import dayjs from 'dayjs';


interface DecodedToken {
  id: number; // Identificador do usuário como número
  exp?: number; // Campo de expiração opcional
  // Adicione outros campos se necessário
}

const { Option } = Select;
const { RangePicker } = DatePicker;

interface Despesa {
  id?: number;
  codigo: string;
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
  centroCusto: string;
  formaPagamento: string;
  observacoes: string;
  ativo: boolean;
  empresa_id:string,
  user_id:string,
}

const categorias = ['Alimentação', 'Transporte', 'Manutenção', 'Serviços', 'Outros'];
const formasPagamento = ['Dinheiro', 'Cartão', 'Transferência', 'Boleto'];
const centrosCusto = ['TI', 'RH', 'Financeiro', 'Marketing', 'Operações'];

const DespesasForm: React.FC = () => {
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [editingDespesa, setEditingDespesa] = useState<Despesa | null>(null);
  const [isDespesaModalVisible, setIsDespesaModalVisible] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [metodoPagamento, setMetodoPagamento] = useState<string | undefined>(undefined);
  const [compraId, setCompraId] = useState<any>();
  const [printer, setPrinter] = useState <boolean>(false)
  const [company, setCompany] = useState<Empresa>()
  const [companyId, setCompanyId] = useState()
  const [articles, setArticles] = useState<any[]>([]);  // Lista de artigos

  const [selectedartigo, setSelectedartigo] = useState<any | null>(null);  // artigo selecionado


  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE || '';

  const selectedDespesas = selectedRowKeys.length
  ? despesas.filter((despesa) => selectedRowKeys.includes(despesa.id!))
  : despesas;



    const fetchData = async () => {
        if (!companyId) return; // Verificar se o companyId está disponível
  
        try {
          setLoading(true);
         
  
          // Buscar artigos
          const articlesResponse = await fetch(
            `${process.env.NEXT_PUBLIC_URL_BASE}/listardespesas/${companyId}`,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
              },
            }
          );
          if (!articlesResponse.ok) {
            throw new Error('Erro ao buscar artigos');
          }
          const articlesData = await articlesResponse.json();
          setArticles(articlesData);
  
          setLoading(false);
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error('Erro ao buscar dados:', error.message);
            message.error('Não foi possível carregar os dados. Por favor, recarregue a página.', 3);
          } else {
            console.error('Erro desconhecido ao buscar dados:', error);
            message.error('Ocorreu um erro desconhecido. Por favor, tente novamente.', 3);
          }
          setLoading(false);
        }
      };
      useEffect(() => {
      fetchData();
    }, [companyId]);

    // Decodificar o token JWT
    useEffect(() => {
      const token = localStorage.getItem('token');
      const companys = localStorage.getItem("companyData")
      if(companys){
        const els = JSON.parse(companys)
        setCompany(els)
        console.log(company)
        setCompanyId(els.id)
        console.log(els)
      }
      
      
      
      
      if (token) {
        try {
          
          const decoded: DecodedToken = jwtDecode(token);
          setUserId(decoded.id);
         
        } catch (error) {
          console.error('Erro ao decodificar o token:', error);
          message.error('Token inválido. Por favor, faça login novamente.', 3);
          window.location.href = '/';
        }
      } else {
        message.warning('Usuário não autenticado. Por favor, faça login.', 3);
        window.location.href = '/';
      }
    }, []);
const rowSelection = {
  selectedRowKeys,
  onChange: (keys: React.Key[]) => {
    setSelectedRowKeys(keys as number[]);
  },
};

  useEffect(() => {
    fetchDespesas(companyId);
    fetchArtigosDespesas(companyId)
  }, []);

  console.log(companyId)

  // Função para buscar as despesas
  const fetchDespesas = async (companyId: any) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/despesas/1`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDespesas(Array.isArray(data) ? data : []);
      } else {
        notification.error({ message: 'Erro ao carregar despesas.' });
      }
    } catch (error) {
      notification.error({ message: 'Erro de rede ao buscar despesas.' });
    } finally {
      setLoading(false);
    }
  };


  const fetchArtigosDespesas = async (companyId: any) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/despesas/1`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDespesas(Array.isArray(data) ? data : []);
      } else {
        notification.error({ message: 'Erro ao carregar despesas.' });
      }
    } catch (error) {
      notification.error({ message: 'Erro de rede ao buscar despesas.' });
    } finally {
      setLoading(false);
    }
  };

  // Função para salvar ou editar uma despesa
  const handleAddEditDespesa = async (values: Omit<Despesa, 'id'>) => {
    const data ={ values, user_id:userId,empresa_id:companyId}
    console.log(values)
   
    const url = editingDespesa ? `${URL_BASE}/despesas/${editingDespesa.id}` : `${URL_BASE}/despesas`;
    const method = editingDespesa ? 'PUT' : 'POST';

    try {
      console.log(companyId, userId)
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      body: JSON.stringify(data),
      });

      if (response.ok) {
        notification.success({
          message: editingDespesa ? 'Despesa atualizada com sucesso!' : 'Despesa criada com sucesso!',
        });
        fetchDespesas(companyId);
        setIsDespesaModalVisible(false);
        setEditingDespesa(null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro na requisição.');
      }
    } catch (error: any) {
      notification.error({ message: error.message || 'Erro ao salvar despesa.' });
    }
  };

  // Função para deletar uma despesa
  const handleDeleteDespesa = async (id: number) => {
    try {
      const response = await fetch(`${URL_BASE}/despesas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (response.ok) {
        notification.success({ message: 'Despesa excluída com sucesso!' });
        fetchDespesas(companyId);
      } else {
        throw new Error('Erro ao excluir despesa.');
      }
    } catch (error: any) {
      notification.error({ message: error.message });
    }
  };

  // Função para filtrar as despesas
  const filteredDespesas = despesas.filter((despesa) => {
    const { categoria, centroCusto, formaPagamento, dateRange } = filters;

    const matchesCategoria = categoria ? despesa.categoria === categoria : true;
    const matchesCentroCusto = centroCusto ? despesa.centroCusto === centroCusto : true;
    const matchesFormaPagamento = formaPagamento ? despesa.formaPagamento === formaPagamento : true;
    const matchesDateRange = dateRange
      ? moment(despesa.data).isBetween(dateRange[0], dateRange[1], 'day', '[]')
      : true;

    return matchesCategoria && matchesCentroCusto && matchesFormaPagamento && matchesDateRange;
  });
  const handleartigoChange = async (value: string) => {
    const selected = articles.find((article) => article.id === value);
    if (selected) {
      setSelectedartigo(selected);
     
    }
  };
  // Função para exportar para Excel
  const handleExportExcel = async () => {
    const dataToExport = selectedDespesas.map(({ id, ...rest }) => rest);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Despesas');

    worksheet.columns = [
      { header: 'Código', key: 'codigo', width: 15 },
      { header: 'Descrição', key: 'descricao', width: 30 },
      { header: 'Categoria', key: 'categoria', width: 20 },
      { header: 'Valor', key: 'valor', width: 15 },
      { header: 'Data', key: 'data', width: 15 },
      { header: 'Centro de Custo', key: 'centroCusto', width: 25 },
      { header: 'Forma de Pagamento', key: 'formaPagamento', width: 20 },
      { header: 'Observações', key: 'observacoes', width: 30 },
    ];

    dataToExport.forEach((despesa) => {
      worksheet.addRow(despesa);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), 'despesas_selecionadas.xlsx');
  };
  const handleExportPDF = () => {
    // Criando o documento no formato horizontal (landscape)
    const doc = new jsPDF('l', 'mm', 'a4');
  
    // Cabeçalho com dados da empresa
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0); // Texto preto
  
    // Nome e dados da empresa
    doc.text(`${company?.descricao}`, 14, 20);
    doc.text(`Nuit: ${company?.nuit}`, 14, 30);
    doc.text(`Email: ${company?.email}`, 14, 40);
    doc.text(`Província: ${company?.provincia} - ${company?.bairro}`, 14, 50);
    doc.text(`Número: ${company?.numero}`, 14, 60);
  
    // Linha de separação
    doc.setDrawColor(0, 0, 0); // Preto
    doc.line(14, 65, 290, 65); // Linha horizontal após os dados da empresa
  
    // Título do Relatório
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório de Despesas', 14, 75);
  
    // Subtítulo
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Data de geração: ${new Date().toLocaleDateString()}`, 14, 85);
  
    // Cabeçalhos da Tabela
    const headers = [
      'Código',
      'Descrição',
      'Categoria',
      'Valor',
      'Data',
      'Centro de Custo',
      'Forma de Pagamento',
      'Observações',
    ];
  
    // Dados da tabela (aqui você vai mapear as despesas)
    const rows = despesas.map((d) => [
      d.codigo,
      d.descricao,
      d.categoria,
      typeof d.valor === 'number' ? d.valor.toFixed(2) : '0.00',
      d.data,
      d.centroCusto,
      d.formaPagamento,
      d.observacoes || '-',
    ]);
  
    const startX = 14;
    const startY = 95;
    const colWidths = [20, 40, 30, 25, 25, 35, 35, 40]; // Largura das colunas
    const rowHeight = 8;
  
    // Renderizando cabeçalhos da tabela
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240); // Fundo cinza claro
    doc.rect(startX, startY, colWidths.reduce((a, b) => a + b), rowHeight, 'F'); // Cabeçalho
  
    headers.forEach((header, index) => {
      const x = startX + colWidths.slice(0, index).reduce((a, b) => a + b, 0);
      doc.text(header, x + 2, startY + 6);
    });
  
    // Renderizando linhas de dados
    let currentY = startY + rowHeight;
  
    rows.forEach((row, rowIndex) => {
      // Cor de fundo alternada para as linhas
      const fillColor = rowIndex % 2 === 0 ? [255, 255, 255] : [245, 245, 245];
      doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
  
      // Renderizando linha
      doc.rect(startX, currentY, colWidths.reduce((a, b) => a + b), rowHeight, 'F');
  
      row.forEach((cell, colIndex) => {
        const x = startX + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0); // Cor do texto
        doc.text(String(cell), x + 2, currentY + 6);
      });
  
      currentY += rowHeight;
  
      // Adicionando nova página, se necessário
      if (currentY + rowHeight > doc.internal.pageSize.height - 30) {
        doc.addPage();
        currentY = 20; // Resetando para o topo da nova página
      }
    });
  
    // Rodapé com dados da empresa
    doc.setFillColor(0, 102, 204); // Azul escuro para o rodapé
    doc.rect(0, doc.internal.pageSize.height - 20, doc.internal.pageSize.width, 20, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255); // Texto branco no rodapé
    doc.text(`Relatório gerado automaticamente em ${new Date().toLocaleString()}`, 14, doc.internal.pageSize.height - 10);
  
    // Salvando o PDF
    doc.save('relatorio_despesas_com_empresa.pdf');
  };
  
  

  const columns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao' },
    { title: 'Categoria', dataIndex: 'categoria', key: 'categoria' },
    { title: 'Valor', dataIndex: 'valor', key: 'valor' },
    { title: 'Data', dataIndex: 'data', key: 'data' },
    { title: 'Centro de Custo', dataIndex: 'centroCusto', key: 'centroCusto' },
    { title: 'Forma de Pagamento', dataIndex: 'formaPagamento', key: 'formaPagamento' },
    { title: 'Observações', dataIndex: 'observacoes', key: 'observacoes' },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_: any, record: Despesa | null) => (
        <Space>
          <Button
            onClick={() => {
              if (record) { // Verifique se 'record' não é null
                setEditingDespesa(record);
                setIsDespesaModalVisible(true);
              }
            }}
          >
            Editar
          </Button>
          <Popconfirm
            title="Você tem certeza que deseja excluir?"
            onConfirm={() => {
              if (record && record.id) { // Verifique se 'record' e 'record.id' não são null
                handleDeleteDespesa(record.id);
              }
            }}
            okText="Sim"
            cancelText="Não"
          >
            <Button danger>Excluir</Button>
          </Popconfirm>
        </Space>
      ),
    }
  ]    
  const myDate = editingDespesa?.data;
  const validDate = myDate ? dayjs(myDate) : null;
  
  return (
    <ErpLayout>
      <div style={{ padding: 20 }}>
        <h1>Gestão de Despesas</h1>
        {loading ? (
          <Spin tip="Carregando..." />
        ) : (
          <>
            <Row gutter={16} style={{ marginBottom: 20 }}>
              <Col span={6}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Filtrar por Categoria"
                  onChange={(value) => setFilters({ ...filters, categoria: value })}
                  allowClear
                >
                  {categorias.map((categoria) => (
                    <Option key={categoria} value={categoria}>
                      {categoria}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col span={6}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Filtrar por Centro de Custo"
                  onChange={(value) => setFilters({ ...filters, centroCusto: value })}
                  allowClear
                >
                  {centrosCusto.map((centro) => (
                    <Option key={centro} value={centro}>
                      {centro}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col span={6}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Filtrar por Forma de Pagamento"
                  onChange={(value) => setFilters({ ...filters, formaPagamento: value })}
                  allowClear
                >
                  {formasPagamento.map((forma) => (
                    <Option key={forma} value={forma}>
                      {forma}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col span={6}>
                <RangePicker
                  style={{ width: '100%' }}
                  onChange={(dates, dateStrings) => setFilters({ ...filters, dateRange: dateStrings })}
                />
              </Col>
            </Row>

            <Space style={{ marginBottom: 20 }}>
              <Button type="primary" onClick={() => setIsDespesaModalVisible(true)}>
                Adicionar Despesa
              </Button>
              <Button icon={<FileExcelOutlined />} onClick={handleExportExcel}>
                Exportar Excel
              </Button>
              <Button icon={<FilePdfOutlined />} onClick={handleExportPDF}>
                Exportar PDF
              </Button>
            </Space>

            <Table
              dataSource={filteredDespesas}
              rowSelection={rowSelection}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />


<Modal
  visible={isDespesaModalVisible}
  title={editingDespesa ? 'Editar Despesa' : 'Adicionar Despesa'}
  onCancel={() => {
    setIsDespesaModalVisible(false);
    setEditingDespesa(null);
  }}
  footer={null}
  destroyOnClose
>
  <Form
     initialValues={{
      ...editingDespesa,
      data: validDate, // Certifique-se de passar o valor como dayjs ou null
    }}
    onFinish={handleAddEditDespesa}
    layout="vertical"
  >
    {/* Botão no topo */}
    <Form.Item>
      <Button
        type="primary"
        htmlType="submit"
        icon={<SaveOutlined />}
        style={{ width: '100%' }}
      >
        Gravar
      </Button>
    </Form.Item>

    <Row gutter={16}>
      <Col span={8}>
        <Form.Item
          label="Código"
          name="codigo"
          rules={[{ required: true, message: 'Informe o código da despesa!' }]}
        >
          <Input />
        </Form.Item>
      </Col>

      <Col span={8}>
         <Form.Item
                         label="Despesa"
                         name="descricao"
                         rules={[{ required: true, message: 'Selecione um Despesa' }]}
                       >
                         <Select
                           placeholder="Selecione um Despesa"
                           onChange={handleartigoChange}
                           loading={loading}
                         >
                           {articles.map((article) => (
                             <Option key={article.id} value={article.descricao}>
                               {article.descricao}
                             </Option>
                           ))}
                         </Select>
                       </Form.Item>
      </Col>

      <Col span={8}>
        <Form.Item
          label="Categoria"
          name="categoria"
          rules={[{ required: true, message: 'Selecione a categoria!' }]}
        >
          <Select>
            {categorias.map((categoria) => (
              <Option key={categoria} value={categoria}>
                {categoria}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
    </Row>

    <Row gutter={16}>
      <Col span={8}>
        <Form.Item
          label="Valor"
          name="valor"
          rules={[{ required: true, message: 'Informe o valor da despesa!' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            min={0}
            step={0.01}
            precision={2}
          />
        </Form.Item>
      </Col>

      <Col span={8}>
        <Form.Item
          label="Data"
          name="data"
          rules={[{ required: true, message: 'Informe a data da despesa!' }]}
        >
         <DatePicker
  style={{ width: '100%' }}
  format="YYYY-MM-DD"
  defaultValue={editingDespesa && editingDespesa.data ? dayjs(editingDespesa.data, 'YYYY-MM-DD') : null}
/>

        </Form.Item>
      </Col>

      <Col span={8}>
        <Form.Item
          label="Centro de Custo"
          name="centroCusto"
          rules={[{ required: true, message: 'Selecione o centro de custo!' }]}
        >
          <Select>
            {centrosCusto.map((centro) => (
              <Option key={centro} value={centro}>
                {centro}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
    </Row>

  
     <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          label="Forma de Pagamento"
          name="formaPagamento"
          rules={[{ required: true, message: 'Selecione a forma de pagamento!' }]}
        >
          <Select>
            {formasPagamento.map((forma) => (
              <Option key={forma} value={forma}>
                {forma}
              </Option>
            ))}
          </Select>
        </Form.Item>
    
        </Col>
       <Col span={12}>
       <Form.Item label="Entregue A" name='receptor'>
      <Input></Input>
    </Form.Item>
    
       </Col>
    

        </Row>
        <Form.Item label="Observações" name="observacoes">
          <Input.TextArea rows={4} />
        </Form.Item>
      
        <Form.Item
          label="Ativo"
          name="ativo"
          valuePropName="checked"
          initialValue={editingDespesa?.ativo ?? true}
        >
          <Switch />
        </Form.Item>
  
   
  </Form>
</Modal>

          </>
        )}
      </div>
    </ErpLayout>
  );
};

export default DespesasForm;
