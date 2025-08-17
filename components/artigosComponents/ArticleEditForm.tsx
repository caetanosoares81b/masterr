// src/components/ArticleEditForm.tsx

"use client";

import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Button,
  Checkbox,
  Select,
  Upload,
  DatePicker,
  InputNumber,
  Row,
  Col,
  message,
  AutoComplete,
  Spin,
  Space
} from 'antd';
import {
  DeleteOutlined,
  UploadOutlined
} from '@ant-design/icons';
import type { UploadProps } from 'antd/es/upload/interface';
import type { RcFile } from 'antd/es/upload/interface';
import { CheckboxChangeEvent } from 'antd/es/checkbox';

import moment from 'moment';
import { jwtDecode } from 'jwt-decode';

const { Option } = Select;

// Interfaces definidas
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

interface ComposedArticle {
  code: string;
  description: string;
  quantity: number;
}

interface DecodedToken {
  id: string;
}

interface Family {
  id: number;
  codigo: string;
  familia: string;
}

interface Subfamily {
  id: number;
  codigo: string;
  name: string;
  familyCode: string;
}

interface Warehouse {
  id: number;
  codigo: string;
  descricao: string;
}

interface ArticleEditFormProps {
  initialArticle: Article;
  onCancel: () => void;
  onUpdate: () => void;
}

const ArticleEditForm: React.FC<ArticleEditFormProps> = ({ initialArticle, onCancel, onUpdate }) => {

  
  const [form] = Form.useForm();
  const [isLotActive, setIsLotActive] = useState<boolean>(!!initialArticle.data_lote);
  const [isPhotoEnabled, setIsPhotoEnabled] = useState<boolean>(!!initialArticle.foto);
  const [isComposedType, setIsComposedType] = useState<boolean>(initialArticle.tipo_artigo === 'composto');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [composedArticles, setComposedArticles] = useState<ComposedArticle[]>(initialArticle.composedArticles || []);
  const [isBarcodeEnabled, setIsBarcodeEnabled] = useState<boolean>(initialArticle.barcodes !== undefined);
  const [isBarcodeFornecedor, setIsBarcodeFornecedor] = useState<boolean>(initialArticle.fornecedorCodes !== undefined);
  const [barcodes, setBarcodes] = useState<string[]>(initialArticle.barcodes || []);
  const [fornecedorCodes, setFornecedorCodes] = useState<string[]>(initialArticle.fornecedorCodes || []);
  const [measure, setMeasure] = useState<string | undefined>(initialArticle.medida);
  const [families, setFamilies] = useState<Family[]>([]);
  const [subfamilies, setSubfamilies] = useState<Subfamily[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string | undefined>(initialArticle.codigo_familia);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [nextCode, setNextCode] = useState<string>(''); // Estado para armazenar o próximo código

  // Estados para armazenar IDs das seleções
  const [idfamilia, setIdfamilia] = useState<number | null>(initialArticle.idfamilia || null);
  const [idarmazem, setIdarmazem] = useState<number | null>(initialArticle.idarmazem || null);
  const [idsubfamilia, setIdsubfamilia] = useState<number | null>(initialArticle.idsubfamilia || null);
const URL_BASE='https://csapi-v01.onrender.com'
  // Buscar userId a partir do token
  useEffect(() => {
    const token = localStorage.getItem("token");
    console.log("Token:", token);
    if (!token) {
      console.error("Token não encontrado no localStorage.");
      return;
    }

    try {
      const decoded = jwtDecode<DecodedToken>(token);
      console.log("Decoded Token:", decoded);
      if (decoded && decoded.id) {
        const parsedId = Number(decoded.id);
        console.log("Parsed User ID:", parsedId);
        setUserId(parsedId); // Assegure que 'id' é numérico
      } else {
        console.error("O token JWT não contém um user_id válido.");
      }
    } catch (error) {
      console.error("Erro ao decodificar o token JWT:", error);
    }
  }, []);

  // Função para buscar famílias do backend
  const fetchFamilies = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${URL_BASE}/familias/${userId}`, { // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        const data: Family[] = await response.json();
        console.log("Famílias recebidas:", data);
        setFamilies(data);
      } else {
        throw new Error('Erro ao carregar as famílias');
      }
    } catch (error: any) {
      console.error(error);
      message.error('Erro ao carregar as famílias');
    }
  };

  // Função para buscar armazéns do backend
  const fetchWarehouses = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${URL_BASE}/armazens/user/${userId}`, { // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        const data: Warehouse[] = await response.json();
        console.log("Armazéns recebidos:", data);
        setWarehouses(data);
      } else {
        throw new Error('Erro ao carregar os armazéns');
      }
    } catch (error: any) {
      console.error(error);
      message.error('Erro ao carregar os armazéns');
    }
  };

  // Buscar famílias e armazéns quando o userId estiver disponível
  useEffect(() => {
    if (userId) {
      fetchFamilies();
      fetchWarehouses();
    }
  }, [userId]);

  // Função para buscar subfamílias do backend com base no código da família selecionada
  const fetchSubfamilies = async (codigo_familia: string) => { // Recebe o código da família como parâmetro
    if (!userId) return;

    try {
      const response = await fetch(`${URL_BASE}/subfamilias/familia/${codigo_familia}`, { // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        const data: Subfamily[] = await response.json();
        console.log("Subfamílias recebidas:", data);
        setSubfamilies(data);
      } else {
        if (response.status === 404) {
          setSubfamilies([]);
          message.warning('Nenhuma subfamília encontrada para esta família.');
        } else {
          throw new Error('Erro ao carregar as subfamílias');
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error('Erro ao carregar as subfamílias');
    }
  };

  // Buscar artigos existentes do backend
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch(`${URL_BASE}/artigos`, { // Endpoint corrigido
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
          },
        });
        if (response.ok) {
          const data: Article[] = await response.json();
          console.log("Artigos recebidos:", data);
          setArticles(data);
        } else {
          throw new Error('Erro ao carregar os artigos');
        }
      } catch (error: any) {
        console.error(error);
        message.error('Erro ao carregar os artigos');
      }
    };
    fetchArticles();
  }, []);

  // Manejo da seleção de família para buscar subfamílias correspondentes
  const handleFamilyChange = (value: string) => {
    setSelectedFamily(value);
    const selectedFamilyObj = families.find(family => family.codigo === value);
    if (selectedFamilyObj) {
      setIdfamilia(selectedFamilyObj.id);
      fetchSubfamilies(value); // Chama fetchSubfamilias com o código da família
      form.setFieldsValue({ codigo_subfamilia: undefined }); // Limpa a subfamília selecionada
      setIdsubfamilia(null); // Reseta o ID da subfamília
    }
  };

  // Manejo da seleção de armazém
  const handleWarehouseChange = (value: string) => {
    const selectedWarehouse = warehouses.find(wh => wh.codigo === value);
    if (selectedWarehouse) {
      setIdarmazem(selectedWarehouse.id);
    } else {
      setIdarmazem(null);
    }
  };

  // Manejo da seleção de subfamília
  const handleSubfamilyChange = (value: string) => {
    const selectedSubfamily = subfamilies.find(subfam => subfam.codigo === value);
    if (selectedSubfamily) {
      setIdsubfamilia(selectedSubfamily.id);
    } else {
      setIdsubfamilia(null);
    }
  };

  // Manejo de toggles para barcodes e fornecedor codes
  const handleBarcodeToggle = (e: CheckboxChangeEvent) => {
    setIsBarcodeEnabled(e.target.checked);
  };
  const handleFornecedorToggle = (e: CheckboxChangeEvent) => {
    setIsBarcodeFornecedor(e.target.checked);
  };

  // Manejo das mudanças nos campos de barcode e fornecedor
  const handleBarcodeChange = (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const newBarcodes = [...barcodes];
    newBarcodes[index] = event.target.value;
    setBarcodes(newBarcodes);
  };
  const handleFornecedorChange = (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const newFornecedor = [...fornecedorCodes];
    newFornecedor[index] = event.target.value;
    setFornecedorCodes(newFornecedor);
  };
  const handleAddBarcode = () => {
    setBarcodes([...barcodes, '']);
  };
  const handleAddFornecedor = () => {
    setFornecedorCodes([...fornecedorCodes, '']);
  };

  // Remoção de barcodes e fornecedor codes
  const handleRemoveBarcode = (index: number) => {
    setBarcodes(barcodes.filter((_, i) => i !== index));
  };
  const handleRemoveFornecedor = (index: number) => {
    setFornecedorCodes(fornecedorCodes.filter((_, i) => i !== index));
  };

  // Manejo dos toggles para lote e foto
  const handleLotChange = (e: CheckboxChangeEvent) => {
    setIsLotActive(e.target.checked);
    if (!e.target.checked) {
      form.setFieldsValue({ data_lote: undefined, descricao_lote: undefined });
    }
  };

  const handlePhotoChange = (e: CheckboxChangeEvent) => {
    setIsPhotoEnabled(e.target.checked);
    if (!e.target.checked) {
      form.setFieldsValue({ foto: [] });
    }
  };

  // Manejo da mudança no tipo de artigo
  const handleArticleTypeChange = (value: string) => {
    setIsComposedType(value === 'composto');
    if (value !== 'composto') {
      setComposedArticles([]);
    }
  };

  // Configurações para o componente Upload
  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isValidFileType = file.type === 'image/jpeg' || file.type === 'image/png';
      if (!isValidFileType) {
        message.error('Apenas arquivos JPG/PNG são aceitos!');
      }
      const isSmallerThan2MB = file.size / 1024 / 1024 < 2;
      if (!isSmallerThan2MB) {
        message.error('A imagem deve ser menor que 2MB!');
      }
      return isValidFileType && isSmallerThan2MB ? false : Upload.LIST_IGNORE;
    },
    onRemove: () => {
      message.success('Arquivo removido!');
    },
    customRequest: ({ file, onSuccess, onError }: any) => {
      const rcFile = file as RcFile;
      setTimeout(() => {
        if (rcFile) {
          onSuccess({}, rcFile);
        } else {
          onError(new Error('Falha no upload'));
        }
      }, 1000);
    },
  };

  // Submissão do formulário de edição
  const onFinish = async (values: any) => {
    if (!userId) {
      message.error('Erro de autenticação. Por favor, faça login novamente.');
      return;
    }
    if (!idfamilia || !idarmazem || !idsubfamilia) {
      message.error('Selecione uma família, armazém e subfamília válidos.');
      return;
    }
    setIsSubmitting(true);
    const updatedArticle: Article = {
      codigo: values.codigo,
      descricao: values.descricao,
      preco_venda: values.preco_venda,
      preco_compra: values.preco_compra,
      tipo_artigo: values.tipo_artigo,
      codigo_armazem: values.codigo_armazem,
      medida: values.medida,
      codigo_familia: values.codigo_familia,
      codigo_subfamilia: values.codigo_subfamilia,
      estoque_minimo: values.estoque_minimo,
      estoque_maximo: values.estoque_maximo,
      estoque_reposicao: values.estoque_reposicao,
      id_usuario: userId, // Usando o estado userId
      idfamilia: idfamilia,
      idarmazem: idarmazem,
      idsubfamilia: idsubfamilia,
      data_lote: isLotActive ? values.data_lote : undefined,
      descricao_lote: isLotActive ? values.descricao_lote : undefined,
      foto: isPhotoEnabled ? (values.foto?.fileList[0]?.url || '') : '',
      composedArticles: isComposedType ? composedArticles : undefined,
      barcodes: isBarcodeEnabled ? barcodes : undefined,
      fornecedorCodes: isBarcodeFornecedor ? fornecedorCodes : undefined,
    };
    try {
      const response = await fetch(`${URL_BASE}/artigos/${updatedArticle.codigo}`, { // Endpoint para atualizar
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify(updatedArticle),
      });
      console.log("Resposta do servidor:", response);
      if (response.ok) {
        const responseData = await response.json();
        message.success(`Artigo atualizado com sucesso! Código: ${responseData.codigo}`);
        onUpdate(); // Atualiza a lista de artigos no componente pai
      } else {
        const errorData = await response.json();
        console.error('Erro na resposta do servidor:', errorData);
        throw new Error(errorData.message || 'Erro ao atualizar o artigo.');
      }
    } catch (error: any) {
      console.log(error);
      console.error('Erro ao atualizar o artigo:', error);
      message.error(`Erro ao atualizar o artigo: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Manejo das mudanças nos artigos compostos
  const handleComposedArticleChange = (index: number, field: keyof ComposedArticle, value: any) => {
    const newComposedArticles = [...composedArticles];
    newComposedArticles[index] = { 
      ...newComposedArticles[index], 
      [field]: field === 'quantity' ? Number(value) : value 
    };
    setComposedArticles(newComposedArticles);
  };

  const handleAddComposedArticle = () => {
    setComposedArticles([...composedArticles, { code: '', description: '', quantity: 0 }]);
  };

  const handleRemoveComposedArticle = (index: number) => {
    setComposedArticles(composedArticles.filter((_, i) => i !== index));
  };

  // Função para normalizar o evento de upload
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e && e.fileList;
  };

  // Preencher o formulário quando initialArticle mudar
  useEffect(() => {
    if (initialArticle) {
      console.log("Setting form values:", initialArticle);
      form.setFieldsValue({
        ...initialArticle,
        data_lote: initialArticle.data_lote ? moment(initialArticle.data_lote) : undefined, // Alterado para undefined
        // Transformar 'foto' para a estrutura esperada pelo Upload
        foto: initialArticle.foto
          ? [
              {
                uid: '-1',
                name: 'foto.jpg',
                status: 'done',
                url: initialArticle.foto,
              },
            ]
          : [],
      });
    } else {
      console.warn("initialArticle está undefined.");
    }
  }, [initialArticle, form]);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      style={{ maxWidth: '1200px', margin: 'auto', padding: '24px', backgroundColor: "#fff" }}
    >
      <div className='grid grid-cols-4 gap-3'>
        <Col>
          <Form.Item label="Código" name="codigo">
            <Input 
              placeholder="Código será gerado automaticamente" 
              maxLength={9} 
              style={{ borderRadius: '6px' }} 
              readOnly // Torna o campo somente leitura
            />
          </Form.Item>
        </Col>
        <Col>
          <Form.Item label="Descrição" name="descricao" rules={[{ required: true, message: 'Por favor, insira a descrição!' }]}>
            <Input placeholder="Digite a descrição" style={{ borderRadius: '6px' }} />
          </Form.Item>
        </Col>
        <Col>
          <Form.Item label="Preço de venda" name="preco_venda">
            <InputNumber min={0} step={0.01} style={{ width: '100%', borderRadius: '6px' }} placeholder="0.00" />
          </Form.Item>
        </Col>
        <Col>
          <Form.Item label="Preço de compra" name="preco_compra">
            <InputNumber min={0} step={0.01} style={{ width: '100%', borderRadius: '6px' }} placeholder="0.00" />
          </Form.Item>
        </Col>
      </div>

      <div className='grid grid-cols-5 gap-3'>
        <Form.Item label="Tipo de artigo" name="tipo_artigo" rules={[{ required: true, message: 'Por favor, selecione o tipo de artigo!' }]}>
          <Select placeholder="Selecione o tipo de artigo" onChange={handleArticleTypeChange} style={{ borderRadius: '6px' }}>
            <Option value="simples">Simples</Option>
            <Option value="composto">Composto</Option>
            <Option value="servico">Serviço</Option>
            <Option value="despesa">Despesa</Option>
          </Select>
        </Form.Item>

        <Form.Item label="Armazém" name="codigo_armazem">
          <Select 
            placeholder="Selecione o armazém" 
            onChange={handleWarehouseChange}
            style={{ borderRadius: '6px' }}
          >
            {warehouses.map(warehouse => (
              <Option key={warehouse.codigo} value={warehouse.codigo}>
                {warehouse.descricao}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item label="Medida" name="medida">
          <Select placeholder="Selecione a medida" onChange={setMeasure} style={{ borderRadius: '6px' }}>
            <Option value="unidade">Unidade</Option>
            <Option value="kilo">Kilo</Option>
            <Option value="pacote">Pacote</Option>
            <Option value="litro">Litro</Option>
          </Select>
        </Form.Item>

        <Form.Item label="Família" name="codigo_familia">
          <Select
            placeholder="Selecione a família"
            onChange={handleFamilyChange}
            style={{ borderRadius: '6px' }}
          >
            {families.map(family => (
              <Option key={family.codigo} value={family.codigo}>
                {family.familia}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item label="Subfamília" name="codigo_subfamilia">
          <Select
            placeholder="Selecione a subfamília"
            disabled={!selectedFamily}
            onChange={handleSubfamilyChange}
            style={{ borderRadius: '6px' }}
          >
            {subfamilies.map(subfamily => (
              <Option key={subfamily.codigo} value={subfamily.codigo}>
                {subfamily.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </div>

      {isComposedType && (
        <>
          {composedArticles.map((article, index) => (
            <div key={index} className='flex justify-between items-center w-full gap-3'>
              <div className='w-[98%] grid grid-cols-3 gap-3'>
                <div>
                  <Form.Item label="Código" style={{ marginBottom: 0 }}>
                    <AutoComplete
                      options={articles.map(a => ({ value: a.codigo, label: a.descricao }))}
                      placeholder="Digite o código"
                      value={article.code}
                      onChange={code => handleComposedArticleChange(index, 'code', code)}
                      style={{ borderRadius: '6px' }}
                    />
                  </Form.Item>
                </div>
                <div>
                  <Form.Item label="Descrição" style={{ marginBottom: 0 }}>
                    <Input value={article.description} readOnly style={{ borderRadius: '6px' }} />
                  </Form.Item>
                </div>
                <div>
                  <Form.Item label="Quantidade" style={{ marginBottom: 0 }}>
                    <InputNumber
                      min={0}
                      value={article.quantity}
                      onChange={value => handleComposedArticleChange(index, 'quantity', value)}
                      style={{ width: '100%', borderRadius: '6px' }}
                    />
                  </Form.Item>
                </div>
              </div>
              <Button icon={<DeleteOutlined />} onClick={() => handleRemoveComposedArticle(index)} />
            </div>
          ))}
          <Button 
            type="dashed" 
            onClick={handleAddComposedArticle} 
            style={{ width: '100%', marginBottom: '16px', borderRadius: '6px', marginTop: '10px', borderColor: '#d9d9d9' }}
          >
            Adicionar Artigo Composto
          </Button>
        </>
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Form.Item label="Estoque mínimo" name="estoque_minimo">
            <InputNumber min={0} style={{ width: '100%', borderRadius: '6px' }} placeholder="0" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item label="Estoque máximo" name="estoque_maximo">
            <InputNumber min={0} style={{ width: '100%', borderRadius: '6px' }} placeholder="0" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item label="Estoque reposição" name="estoque_reposicao">
            <InputNumber min={0} style={{ width: '100%', borderRadius: '6px' }} placeholder="0" />
          </Form.Item>
        </Col>
      </Row>

      <div className='flex flex-wrap gap-4 mb-4'>
        <Form.Item name="activateLot" valuePropName="checked">
          <Checkbox onChange={handleLotChange}>Ativar lote</Checkbox>
        </Form.Item>
        <Form.Item name="cancelArticle" valuePropName="checked">
          <Checkbox>Anular artigo</Checkbox>
        </Form.Item>
        <Form.Item name="enablePhoto" valuePropName="checked">
          <Checkbox onChange={handlePhotoChange}>Incluir foto do artigo</Checkbox>
        </Form.Item>
        <Form.Item>
          <Checkbox onChange={handleBarcodeToggle}>Ativar códigos de barras</Checkbox>
        </Form.Item>
        <Form.Item>
          <Checkbox onChange={handleFornecedorToggle}>Código do Fornecedor</Checkbox>
        </Form.Item>
      </div>

      {isPhotoEnabled && (
        <Form.Item label="Foto do artigo" name="foto" valuePropName="fileList" getValueFromEvent={normFile}>
          <Upload {...uploadProps} listType="picture" style={{ borderRadius: '6px' }}>
            <Button icon={<UploadOutlined />} style={{ borderRadius: '6px' }}>Upload</Button>
          </Upload>
        </Form.Item>
      )}

      {isLotActive && (
        <div className='grid grid-cols-2 gap-5' style={{ padding: '16px', borderRadius: '6px', background: '#f5f5f5' }}>
          <Form.Item label="Data do lote" name="data_lote">
            <DatePicker style={{ width: '100%', borderRadius: '6px' }} placeholder="Selecione a data do lote" />
          </Form.Item>

          <Form.Item label="Descrição do lote" name="descricao_lote">
            <Input placeholder="Digite a descrição do lote" style={{ borderRadius: '6px' }} />
          </Form.Item>
        </div>
      )}

      {isBarcodeEnabled && (
        <>
          <div className='grid grid-cols-5 gap-5 mb-5'>
            {barcodes.map((barcode, index) => (
              <div key={index} className='flex'>
                <Form.Item style={{ flex: 1, margin: 0 }}>
                  <Input
                    value={barcode}
                    onChange={handleBarcodeChange(index)}
                    placeholder="Código de barra"
                    maxLength={35}
                    style={{ width: 160 }}
                  />
                </Form.Item>
                <Button type="link" onClick={() => handleRemoveBarcode(index)}>
                  <DeleteOutlined />
                </Button>
              </div>
            ))}
          </div>

          <Button type="dashed" onClick={handleAddBarcode} style={{ width: '100%', marginBottom: '16px' }}>
            Adicionar Código de Barras
          </Button>
        </>
      )}

      {isBarcodeFornecedor && (
        <>
          <div className='grid grid-cols-5 gap-5 mb-5'>
            {fornecedorCodes.map((code, index) => (
              <div key={index} className='flex'>
                <Form.Item style={{ flex: 1, margin: 0 }}>
                  <Input
                    value={code}
                    onChange={handleFornecedorChange(index)}
                    placeholder="Código do fornecedor"
                    maxLength={6}
                    style={{ width: 160 }}
                  />
                </Form.Item>
                <Button type="link" onClick={() => handleRemoveFornecedor(index)}>
                  <DeleteOutlined />
                </Button>
              </div>
            ))}
          </div>

          <Button type="dashed" onClick={handleAddFornecedor} style={{ width: '100%', marginBottom: '16px' }}>
            Adicionar Código do Fornecedor
          </Button>
        </>
      )}

      <Form.Item>
        <Space>
          <Button
            type="primary"
            htmlType="submit"
            loading={isSubmitting}
            style={{ borderRadius: '6px', backgroundColor: '#1890ff', borderColor: '#1890ff' }}
          >
            {isSubmitting ? 'Atualizando...' : 'Atualizar'}
          </Button>
          <Button onClick={onCancel} style={{ borderRadius: '6px' }}>
            Cancelar
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default ArticleEditForm;
