"use client";

import React, { useState } from 'react';
import { Form, Input, Button, Table, Row, Col, Divider, Card, Tabs, Select, Modal, InputNumber } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { TabPane } = Tabs;
const { Option } = Select;

interface Product {
  key: string;
  product: string;
  quantity: number;
  price: number;
  tax: string;
}

const TaxSelect: React.FC<{ record: Product }> = ({ record }) => {
  const [tax, setTax] = useState<string>('simplified');
  const [customTax, setCustomTax] = useState<number>(0);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleTaxChange = (value: string) => {
    setTax(value);
    if (value === 'custom') {
      setIsModalVisible(true);
    }
  };

  const handleCustomTaxChange = (value: number) => {
    setCustomTax(value);
    setIsModalVisible(false);
  };

  return (
    <>
      <Select value={tax} onChange={handleTaxChange} style={{ width: '100%' }}>
        <Option value="simplified">Simplificada (3%)</Option>
        <Option value="normal">Normal (17%)</Option>
        <Option value="custom">Customizada</Option>
      </Select>
      {isModalVisible && (
        <Modal
          title="Definir Imposto Customizado"
          visible={isModalVisible}
          onOk={() => handleCustomTaxChange(customTax)}
          onCancel={() => setIsModalVisible(false)}
        >
          <InputNumber
            min={0}
            max={100}
            defaultValue={customTax}
            onChange={(value) => setCustomTax(value || 0)}
            formatter={value => `${value}%`}
            parser={value => parseFloat(value?.replace('%', '') || '0')}
          />
        </Modal>
      )}
    </>
  );
};

const DocumentPage: React.FC = () => {
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [dataSource, setDataSource] = useState<Product[]>([
    { key: '1', product: '', quantity: 1, price: 0, tax: 'simplified' },
  ]);

  const handleClientSelect = (value: string) => {
    setSelectedClient(value);
  };

  const handleFieldChange = (index: number, field: keyof Product, value: any) => {
    const newData = [...dataSource];
    newData[index] = { ...newData[index], [field]: value };
    setDataSource(newData);
  };

  const handleAddLine = () => {
    const newLine = {
      key: String(dataSource.length + 1),
      product: '',
      quantity: 1,
      price: 0,
      tax: 'simplified',
    };
    setDataSource([...dataSource, newLine]);
  };

  const handleRemoveLine = (index: number) => {
    const newData = dataSource.filter((_, i) => i !== index);
    setDataSource(newData);
  };

  const columns: ColumnsType<Product> = [
    {
      title: 'Produto',
      dataIndex: 'product',
      key: 'product',
      render: (_, record, index) => (
        <Input
          value={record.product}
          onChange={(e) => handleFieldChange(index, 'product', e.target.value)}
          placeholder="Buscar produto"
        />
      ),
    },
    {
      title: 'Quantidade',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (_, record, index) => (
        <Input
          type="number"
          value={record.quantity}
          onChange={(e) => handleFieldChange(index, 'quantity', Number(e.target.value))}
          placeholder="1,00"
        />
      ),
    },
    {
      title: 'Preço',
      dataIndex: 'price',
      key: 'price',
      render: (_, record, index) => (
        <Input
          value={record.price}
          onChange={(e) => handleFieldChange(index, 'price', Number(e.target.value))}
          placeholder="0,00 MT"
        />
      ),
    },
    {
      title: 'Impostos',
      dataIndex: 'tax',
      key: 'tax',
      render: (_, record) => <TaxSelect record={record} />,
    },
    {
      title: '',
      key: 'action',
      render: (_, __, index) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveLine(index)}
        >
          Excluir
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Card title="Fatura de Cliente">
        <Row gutter={16}>
          <Col span={16}>
            <h2>INV/2024/00001</h2>
          </Col>
          <Col span={8}>
            <Row justify="space-between">
              <Col>
                <div>Data da fatura</div>
                <div>12/08/2024</div>
              </Col>
              <Col>
                <div>Condições de pagamento</div>
                <div>15 dias</div>
              </Col>
            </Row>
          </Col>
        </Row>

        <Divider />

        <Form layout="vertical">
          <Form.Item label="Cliente" name="client">
            <Select
              placeholder="Selecionar cliente"
              onChange={handleClientSelect}
              style={{ width: '100%' }}
            >
              <Option value="client1">Cliente 1</Option>
              <Option value="client2">Cliente 2</Option>
              <Option value="client3">Cliente 3</Option>
              {/* Adicione mais opções conforme necessário */}
            </Select>
          </Form.Item>

          <Tabs defaultActiveKey="1">
            <TabPane tab="Linhas da fatura" key="1">
              <Table
                columns={columns}
                dataSource={dataSource}
                pagination={false}
                rowKey="key"
              />
              <Button
                type="dashed"
                style={{ marginTop: 16 }}
                block
                icon={<PlusOutlined />}
                onClick={handleAddLine}
              >
                Adicionar uma linha
              </Button>
              <Button type="link">Adicionar uma seção</Button>
              <Button type="link">Adicionar uma nota</Button>
              <Button type="link">Catálogo</Button>
            </TabPane>
            <TabPane tab="Outras informações" key="2">
              {/* Conteúdo adicional */}
            </TabPane>
          </Tabs>

          <Divider />

          <Row justify="end" style={{ marginTop: 16 }}>
            <Col>
              <div style={{ fontWeight: 'bold', fontSize: 'large' }}>
                Total: 0,00 MT
              </div>
            </Col>
          </Row>

          <Row justify="end" gutter={8} style={{ marginTop: 16 }}>
            <Col>
              <Button type="default">Cancelar</Button>
            </Col>
            <Col>
              <Button type="primary">Confirmar</Button>
            </Col>
          </Row>
        </Form>
      </Card>
    </div>
  );
};

export default DocumentPage;
