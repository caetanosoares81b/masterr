"use client"
import React, { useState, useEffect } from "react";
import { Form, Input, InputNumber, Button, Select, Checkbox, Upload, DatePicker, AutoComplete, Row, Col } from "antd";
import { UploadOutlined, DeleteOutlined } from "@ant-design/icons";
import { CheckboxChangeEvent } from "antd/es/checkbox";

const { Option } = Select;

interface ComposedArticle {
  code: string;
  description: string;
  quantity: number;
}

interface ArticleEditFormProps {
  initialValues: {
    code: string;
    description: string;
    salePrice?: number;
    purchasePrice?: number;
    articleType?: string;
    supplier?: string;
    barcode?: string;
    warehouse?: string;
    minStock?: number;
    maxStock?: number;
    reorderStock?: number;
    activateLot?: boolean;
    cancelArticle?: boolean;
    enablePhoto?: boolean;
    composedArticles?: ComposedArticle[];
    expiryDate?: string; // ou Date
    barcodes?: string[];
    family?: string;
  };
  onSubmit: (values: any) => void;
}

const ArticleEditForm: React.FC<ArticleEditFormProps> = ({ initialValues, onSubmit }) => {
  const [form] = Form.useForm();
  const [composedArticles, setComposedArticles] = useState<ComposedArticle[]>(initialValues.composedArticles || []);
  const [isPhotoEnabled, setIsPhotoEnabled] = useState(initialValues.enablePhoto || false);
  const [isLotActive, setIsLotActive] = useState(initialValues.activateLot || false);
  const [isBarcodeEnabled, setIsBarcodeEnabled] = useState(false);
  const [barcodes, setBarcodes] = useState<string[]>(initialValues.barcodes || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ShowPanelEdit, setShowPanelEdit] = useState<any>(false)
  const [isBarcodeFornecedor, setIsBarcodeFornecedor] = useState(false);
  const [Fornecedorcodes, setFornecedorCodes] = useState<string[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string | undefined>(undefined);
  const [subfamilies, setSubfamilies] = useState<{ code: string; name: string }[]>([]);
  const [families, setFamilies] = useState<{ code: string; name: string; subfamilies: { code: string; name: string }[] }[]>([]);
  const [isComposedType, setIsComposedType] = useState(false);

  const handleArticleTypeChange = (value: string) => {
    setIsComposedType(value === 'composed');
  };
  
  const [measure, setMeasure] = useState<string | undefined>(undefined);
  useEffect(() => {
    form.setFieldsValue(initialValues);
    setComposedArticles(initialValues.composedArticles || []);32
    setIsPhotoEnabled(initialValues.enablePhoto || false);
    setIsLotActive(initialValues.activateLot || false);
    setBarcodes(initialValues.barcodes || []);
  }, [initialValues, form]);

  const handleAddComposedArticle = () => {
    setComposedArticles([...composedArticles, { code: "", description: "", quantity: 0 }]);
  };
  const handleBarcodfornecedor = (e: CheckboxChangeEvent) => {
    setIsBarcodeFornecedor(e.target.checked);
  };
  
  const handleComposedArticleChange = (index: number, field: keyof ComposedArticle, value: any) => {
    const updatedArticles = [...composedArticles];
    updatedArticles[index] = { ...updatedArticles[index], [field]: value };
    setComposedArticles(updatedArticles);
  };

  const handleRemoveComposedArticle = (index: number) => {
    const updatedArticles = composedArticles.filter((_, i) => i !== index);
    setComposedArticles(updatedArticles);
  };

  const handleLotChange = (e: any) => {
    setIsLotActive(e.target.checked);
  };

  const handlePhotoChange = (e: any) => {
    setIsPhotoEnabled(e.target.checked);
  };

  const handleBarcodeToggle = (e: any) => {
    setIsBarcodeEnabled(e.target.checked);
  };
  const handleRemoveFornecedor = (index: number) => {
    setFornecedorCodes(Fornecedorcodes.filter((_, i) => i !== index));
  };
  const handleBarcodeChange = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const updatedBarcodes = [...barcodes];
    updatedBarcodes[index] = e.target.value;
    setBarcodes(updatedBarcodes);
  };

  const handleFornecedorChange = (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const newFornecedor = [...Fornecedorcodes];
    newFornecedor[index] = event.target.value; // Usa apenas um argumento
    setFornecedorCodes(newFornecedor);
  };

  const handleRemoveBarcode = (index: number) => {
    const updatedBarcodes = barcodes.filter((_, i) => i !== index);
    setBarcodes(updatedBarcodes);
  };


  const handleFamilyChange = (value: string) => {
    const family = families.find(fam => fam.code === value);
    setSelectedFamily(value);
    setSubfamilies(family ? family.subfamilies : []);
  };

  const handleAddBarcode = () => {
    setBarcodes([...barcodes, ""]);
  };

  const onFinish = async (values: any) => {
    setIsSubmitting(true);
    const finalValues = { ...values, barcodes, composedArticles, activateLot: isLotActive, enablePhoto: isPhotoEnabled };
    console.log("Valores do formulário:", finalValues);
    setIsSubmitting(false);
    onSubmit(finalValues);
  };

  return (
    
    <Form
    form={form}
    layout="vertical"
    onFinish={onFinish}
    style={{ maxWidth: '100%', margin: 'auto', padding: '24px', background: '#f9f9f9', backgroundColor:"#fff", zIndex:0}}
  >

<div className=' flex gap-3'>
        <Col >
          <Form.Item label="Código" name="code" rules={[{ required: true, message: 'Por favor, insira o código!' }]}>
            <Input disabled placeholder="Digite o código" maxLength={6} style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }} />
          </Form.Item>
        </Col>
        <Col >
          <Form.Item label="Descrição" name="description" rules={[{ required: true, message: 'Por favor, insira a descrição!' }]}>
            <Input placeholder="Digite a descrição" style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)', width:'500px' }} />
          </Form.Item>
        </Col>
        <Col >
          <Form.Item label="Preço de venda" name="salePrice" >
            <InputNumber min={0} step={0.01} style={{ width: '100%', borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }} placeholder="0.00" />
          </Form.Item>
        </Col>
        <Col>
          <Form.Item label="Preço de compra" name="purchasePrice">
            <InputNumber min={0} step={0.01} style={{ width: '100%', borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }} placeholder="0.00" />
          </Form.Item>
        </Col>
      
        </div>  <div className='grid grid-cols-5 gap-3'>
  <Form.Item label="Tipo de artigo" name="articleType" rules={[{ required: true, message: 'Por favor, selecione o tipo de artigo!' }]}>
        <Select placeholder="Selecione o tipo de artigo" onChange={handleArticleTypeChange} style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }}>
          <Option value="simple">Simples</Option>
          <Option value="composed">Composto</Option>
          <Option value="service">Serviço</Option>
          <Option value="expense">Despesa</Option>
        </Select>
      </Form.Item>

     
   

      <div>
      <Form.Item label="Armazém" name="warehouse">
        <Select placeholder="Selecione o armazém" style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }}>
          <Option value="warehouse1">Armazém 1</Option>
          <Option value="warehouse2">Armazém 2</Option>
          <Option value="warehouse3">Armazém 3</Option>
        </Select>
      </Form.Item>
      </div>
      <Form.Item label="Medida" name="measure" >
        <Select
          placeholder="Selecione a medida"
          onChange={setMeasure}
          style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }}
        >
          <Option value="unidade">Unidade</Option>
          <Option value="kilo">Kilo</Option>
          <Option value="pacote">Pacote</Option>
          <Option value="litro">Litro</Option>
        </Select>
      </Form.Item>

       <Form.Item label="Família" name="family" >
        <Select
          placeholder="Selecione a família"
          onChange={handleFamilyChange}
          style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }}
        >
          {families.map(family => (
            <Option key={family.code} value={family.code}>
              {family.name}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item label="Subfamília" name="subfamily" rules={[{ required: true, message: 'Por favor, selecione a subfamília!' }]}>
        <Select
          placeholder="Selecione a subfamília"
          disabled={!selectedFamily}
          style={{ borderRadius: '6px', boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.1)' }}
        >
          {subfamilies.map(subfamily => (
            <Option key={subfamily.code} value={subfamily.code}>
              {subfamily.name}
            </Option>
          ))}
        </Select>
      </Form.Item>
  </div>
     
      {composedArticles.map((article, index) => (
        <div key={index} className=" flex justify-between items-center w-full gap-3">
          <div className=' w-[98%] grid grid-cols-3 gap-3'>
          <Form.Item label="Código" style={{ marginBottom: 0 }}>
            <AutoComplete
              options={[]} // Adicione opções conforme necessário
              placeholder="Digite o código"
              value={article.code}
              onChange={code => handleComposedArticleChange(index, "code", code)}
              style={{ borderRadius: "6px" }}
            />
          </Form.Item>
          <Form.Item label="Descrição" style={{ marginBottom: 0 }}>
            <Input value={article.description} readOnly style={{ borderRadius: "6px" }} />
          </Form.Item>
          <Form.Item label="Quantidade" style={{ marginBottom: 0 }}>
            <InputNumber
              min={0}
              value={article.quantity}
              onChange={value => handleComposedArticleChange(index, "quantity", value)}
              style={{ width: "100%", borderRadius: "6px" }}
            />
          </Form.Item>
          </div>
          <span onClick={() => handleRemoveComposedArticle(index)} className="cursor-pointer">
            <DeleteOutlined />
          </span>
        </div>
      ))}
      <Button type="dashed" onClick={handleAddComposedArticle} style={{ width: "100%", marginBottom: "16px" }}>
        Adicionar Artigo Composto
      </Button>
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Form.Item label="Stock mínimo" name="minStock">
            <InputNumber min={0} style={{ width: "100%", borderRadius: "6px" }} placeholder="0" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Stock máximo" name="maxStock">
            <InputNumber min={0} style={{ width: "100%", borderRadius: "6px" }} placeholder="0" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Stock reposição" name="reorderStock">
            <InputNumber min={0} style={{ width: "100%", borderRadius: "6px" }} placeholder="0" />
          </Form.Item>
        </Col>
      </Row>

      <div className=' flex'>
  
  <Form.Item name="activateLot" valuePropName="checked">
          <Checkbox onChange={handleLotChange} style={{ fontSize: '14px' }}>Ativar lote</Checkbox>
        </Form.Item>
        <Form.Item name="cancelArticle" valuePropName="checked">
          <Checkbox style={{ fontSize: '14px' }}>Anular artigo</Checkbox>
        </Form.Item>
        <Form.Item name="enablePhoto" valuePropName="checked">
          <Checkbox onChange={handlePhotoChange} style={{ fontSize: '14px' }}>Incluir foto do artigo</Checkbox>
  
        </Form.Item>
        <Form.Item>
    <Checkbox onChange={handleBarcodeToggle} style={{ fontSize: '14px' }}>
      Ativar códigos de barras
    </Checkbox>
    <Checkbox onChange={handleBarcodfornecedor} style={{ fontSize: '14px' }}>
     codigo do Fornecedor
    </Checkbox>
  </Form.Item>
  </div>

      {isPhotoEnabled && (
        <Form.Item label="Foto do Artigo">
          <Upload name="file" action="/upload.do" listType="picture" maxCount={1}>
            <Button icon={<UploadOutlined />}>Clique para enviar</Button>
          </Upload>
        </Form.Item>
      )}


{isBarcodeEnabled && (
  <>
  <div className=' grid grid-cols-5 gap-5 mb-5'>
    {barcodes.map((barcode, index) => (
      <div key={index} style={{ alignItems: 'center' }} className=' flex '>
        <Form.Item style={{ flex: 1, margin: 0}}>
          <Input
            value={barcode}
            onChange={handleBarcodeChange(index)} // Chama a função com o índice
            placeholder="Código de barra"
            maxLength={35}
            width={5000}
            style={{width:160}}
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
<div className=' grid grid-cols-5 gap-5 mb-5  justify-center items-center'>
  {isBarcodeFornecedor && (
  <>
    {Fornecedorcodes.map((barcode, index) => (
      <div key={index} style={{ display: 'flex', alignItems: 'center' }} className=' flex gap-5'>
        <Form.Item style={{ flex: 1, margin: 0 }}>
          <Input
            value={barcode}
            onChange={handleFornecedorChange(index)} // Chama a função com o índice
            placeholder="Código do fornecedor"
            maxLength={6}
            width={5000}
            style={{width:160}}
          />
        </Form.Item>
        <Button type="link" onClick={() => handleRemoveFornecedor(index)}>
          <DeleteOutlined />
        </Button>
      </div>
    ))}

    
    
    
  </>
)}
</div>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={isSubmitting} style={{ borderRadius: "6px" }}>
          Salvar
        </Button>
      </Form.Item>
    </Form>
  );
};

export default ArticleEditForm;
