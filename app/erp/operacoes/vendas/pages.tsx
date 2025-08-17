// src/SalesForm.tsx

"use client";

import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Select,
  Dropdown,
  Modal,
  Table,
  message,
  Tabs,
  Menu,
  notification,
} from "antd";
import { DownOutlined } from "@ant-design/icons";
import {
  Client,
  Article,
  PaymentCondition,
  Item,
  Summary,
} from "./types";
import moment from "moment";
import ErpLayout from "@/components/admin/erpl4tout";
import type { SelectProps } from 'antd';

const { Option } = Select;
const { TabPane } = Tabs;

// Definição da função filterOption com tipos explícitos
const handleFilterOption: SelectProps<string>['filterOption'] = (input, option) => {
  const childrenText = option?.children as string | undefined; // Tipagem explícita para 'children'
  
  if (typeof childrenText === 'string') {
    return childrenText.toLowerCase().includes(input.toLowerCase());
  }
  
  return false;
};

const SalesForm: React.FC = () => {
  const [form] = Form.useForm();
  const [documentNumber, setDocumentNumber] = useState<string>("");
  const [clients, setClients] = useState<Client[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [paymentConditions, setPaymentConditions] = useState<PaymentCondition[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<string[]>([]);
  const [summary, setSummary] = useState<Summary>({
    merchandise: 0,
    iva: 0,
    discount: 0,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);

  // URLs dos Endpoints do Backend
 const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE ; // Atualize conforme a configuração do seu backend

  // Função para buscar dados do backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Buscar Clientes
        const clientsResponse = await fetch(`${URL_BASE}/clients`);
        if (!clientsResponse.ok) {
          throw new Error("Erro ao buscar clientes");
        }
        const clientsData: Client[] = await clientsResponse.json();
        setClients(clientsData);

        // Buscar Artigos
        const articlesResponse = await fetch(`${URL_BASE}/articles`);
        if (!articlesResponse.ok) {
          throw new Error("Erro ao buscar artigos");
        }
        const articlesData: Article[] = await articlesResponse.json();
        setArticles(articlesData);

        // Buscar Condições de Pagamento
        const paymentConditionsResponse = await fetch(`${URL_BASE}/payment-conditions`);
        if (!paymentConditionsResponse.ok) {
          throw new Error("Erro ao buscar condições de pagamento");
        }
        const paymentConditionsData: PaymentCondition[] = await paymentConditionsResponse.json();
        setPaymentConditions(paymentConditionsData);

        // Buscar Armazéns
        const warehousesResponse = await fetch(`${URL_BASE}/warehouses`);
        if (!warehousesResponse.ok) {
          throw new Error("Erro ao buscar armazéns");
        }
        const warehousesData: string[] = await warehousesResponse.json();
        setWarehouseOptions(warehousesData);

        // Buscar Próximo Número de Documento
        const docNumberResponse = await fetch(`${URL_BASE}/document-number`);
        if (!docNumberResponse.ok) {
          throw new Error("Erro ao buscar número do documento");
        }
        const docNumberData: { nextNumber: string } = await docNumberResponse.json();
        setDocumentNumber(docNumberData.nextNumber);
      } catch (error: any) {
        console.error("Erro ao buscar dados:", error);
        message.error("Não foi possível carregar os dados. Por favor, tente novamente.", 3);
      }
    };

    fetchData();
  }, []);

  // Função para incrementar o número do documento após salvar
  const incrementDocumentNumber = async () => {
    try {
      const response = await fetch(`${URL_BASE}/document-number`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Erro ao incrementar número do documento");
      }
      const data: { nextNumber: string } = await response.json();
      setDocumentNumber(data.nextNumber);
    } catch (error: any) {
      console.error("Erro ao incrementar número do documento:", error);
      message.error("Não foi possível incrementar o número do documento.", 3);
    }
  };

  // Função para buscar informações do cliente selecionado
  const handleClientSearch = (value: string) => {
    const client = clients.find((c) => c.code === value);
    if (client) {
      form.setFieldsValue({
        clientName: client.name,
        address: client.address,
        nuit: client.nuit,
      });
    } else {
      form.resetFields(["clientName", "address", "nuit"]);
    }
  };

  // Função para calcular o resumo
  const calculateSummary = (values: any) => {
    let merchandise = 0;
    let iva = 0;
    let discount = 0;

    if (values.items) {
      values.items.forEach((item: Item) => {
        merchandise += item.quantity * item.unitPrice;
        iva += (item.quantity * item.unitPrice) * (item.iva / 100 || 0);
        discount += (item.quantity * item.unitPrice) * (item.discount / 100 || 0);
      });
    }

    setSummary({
      merchandise,
      iva,
      discount,
      total: merchandise + iva - discount,
    });
  };

  // Manipulação do envio do formulário
  const onFinish = async (values: any) => {
    calculateSummary(values);
  
    // Exibir resumo antes de imprimir
    Modal.confirm({
      title: "Confirmação de Venda",
      content: (
        <div>
          <p>Merchandise/Serviço: {summary.merchandise.toFixed(2)} MZN</p>
          <p>IVA: {summary.iva.toFixed(2)} MZN</p>
          <p>Desconto: {summary.discount.toFixed(2)} MZN</p>
          <p>Total: {summary.total.toFixed(2)} MZN</p>
        </div>
      ),
      onOk: async () => {
        setLoading(true);
        try {
          // Preparar dados para envio
          const saleData = {
            documentNumber,
            documentType: values.documentType,
            series: values.series,
            clientCode: values.clientCode,
            items: values.items,
            paymentCondition: values.paymentCondition,
            loadingLocation: values.loadingLocation,
            unloadingLocation: values.unloadingLocation,
            emissionDate: moment().toISOString(),
          };
  
          // Enviar dados para o backend
          const response = await fetch(`${URL_BASE}/sales`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(saleData),
          });
  
          if (response.ok) {
            message.success("Documento gravado e impresso com sucesso!", 3);
            // Incrementar o número do documento
            await incrementDocumentNumber();
            // Resetar o formulário
            form.resetFields();
            setSummary({
              merchandise: 0,
              iva: 0,
              discount: 0,
              total: 0,
            });
            
          } else {
            const errorData = await response.json();
            handleBackendError(response.status, errorData.message);
          }
        } catch (error: any) {
          console.error("Erro ao salvar o documento:", error);
          message.error("Ocorreu um erro inesperado. Tente novamente.", 3);
        } finally {
          setLoading(false);
        }
      },
    });
  };
  
  // Função para tratar erros do backend
  const handleBackendError = (status: number, message?: string) => {
    switch (status) {
      case 400:
        notification.error({
          message: "Erro de Solicitação",
          description: message || "Os dados enviados estão incorretos ou incompletos.",
          duration: 4,
        });
        break;
      case 500:
        notification.error({
          message: "Erro no Servidor",
          description: message || "Stoque insuficiente.",
          duration: 4,
        });
        break;
      default:
        notification.error({
          message: "Erro Desconhecido",
          description: message || "Ocorreu um erro inesperado.",
          duration: 4,
        });
        break;
    }
  };
  
  // Menu para "Outras Funções"
  const menu = (
    <Menu>
      <Menu.Item key="1">Desbloquear</Menu.Item>
      <Menu.Item key="2">Converter</Menu.Item>
      <Menu.Item key="3">Estornar</Menu.Item>
    </Menu>
  );

  return (
    <ErpLayout>
      <div className="bg-darkBlue-50 min-h-screen pt-14 px-1 w-[50%] mx-auto">
        {/* Cabeçalho com Botões e Menu */}
        <div className="flex justify-between mb-6">
          <div>
            <Button
              type="primary"
              className="mr-2 bg-darkBlue-500 hover:bg-darkBlue-600"
              onClick={() => form.resetFields()}
            >
              Novo
            </Button>

            <Button
              type="default"
              className="mr-2 bg-darkBlue-200 hover:bg-darkBlue-300"
              onClick={() => form.submit()}
              loading={loading}
            >
              Gravar
            </Button>
            <Button
              type="default"
              className="mr-2 bg-darkBlue-200 hover:bg-darkBlue-300"
              onClick={() => form.submit()} // Pode adicionar funcionalidade de imprimir
              loading={loading}
            >
              Gravar e Imprimir
            </Button>

            <Button
              type="default"
              className="mr-2 bg-darkBlue-200 hover:bg-darkBlue-300"
              onClick={() => { /* Adicionar funcionalidade de imprimir */ }}
            >
              Imprimir
            </Button>
            <Button
              type="default"
              className="mr-2 bg-darkBlue-200 hover:bg-darkBlue-300"
              onClick={() => { /* Adicionar funcionalidade de salvar rascunho */ }}
            >
              Rascunho
            </Button>
          </div>
          <Dropdown overlay={menu}>
            <Button className="bg-darkBlue-500 hover:bg-darkBlue-600">
              Outras Funções <DownOutlined />
            </Button>
          </Dropdown>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            documentNumber: documentNumber,
            emissionDate: moment(),
            items: [
              {
                code: "",
                description: "",
                warehouse: "",
                batch: "",
                quantity: 1,
                unitPrice: 0,
                unit: "",
                discount: 0,
                iva: 0,
              },
            ],
          }}
          className="bg-white rounded shadow-sm p-4"
        >
          {/* Tabs para separar o formulário em seções */}
          <Tabs defaultActiveKey="1" type="card" className="mb-6">
            {/* Tab 1: Informações do Documento */}
            <TabPane tab="Documento" key="1">
              <div className="grid grid-cols-7 gap-3">
                {/* 1. Tipo de Documento */}
                <Form.Item
                  name="documentType"
                  label="Tipo de Documento"
                  className="col-span-1"
                  rules={[
                    { required: true, message: "Por favor, selecione o tipo de documento." },
                  ]}
                >
                  <Select
                    placeholder="Selecione o tipo de documento"
                    className="text-darkBlue-700"
                    dropdownClassName="bg-darkBlue-100"
                  >
                    <Option value="Proforma">Proforma</Option>
                    <Option value="Factura">Factura</Option>
                    <Option value="VD">VD</Option>
                    <Option value="Factura/VD">Factura/Recibo</Option>
                    <Option value="Guia de Marcha">Guia de Marcha</Option>
                    <Option value="Nota de Credito">Nota de Credito</Option>
                    <Option value="Nota de Debito">Nota de Debito</Option>
                    <Option value="Encomenda">Encomenda</Option>
                  </Select>
                </Form.Item>

                {/* 2. Número de Documento */}
                <Form.Item
                  name="documentNumber"
                  label="N. de Documento"
                  className="col-span-1"
                  rules={[
                    { required: true, message: "Número do documento é obrigatório." },
                  ]}
                >
                  <Input
                    value={documentNumber}
                    readOnly
                    className="border-darkBlue-500"
                  />
                </Form.Item>

                {/* 3. Série */}
                <Form.Item
                  name="series"
                  label="Série"
                  className="col-span-1"
                  rules={[
                    { required: true, message: "Por favor, selecione a série." },
                  ]}
                >
                  <Select
                    placeholder="Selecione a série"
                    className="text-darkBlue-700"
                    dropdownClassName="bg-darkBlue-100"
                    loading={warehouseOptions.length === 0}
                    showSearch
                    optionFilterProp="children"
                    filterOption={handleFilterOption}
                  >
                    {warehouseOptions.map((s, index) => (
                      <Option key={index} value={s}>
                        {s}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                {/* 4. Código do Cliente */}
                <Form.Item
                  name="clientCode"
                  label="Código do Cliente"
                  rules={[
                    { required: true, message: "Código do cliente é obrigatório." },
                  ]}
                  className="col-span-1"
                >
                  <Select
                    showSearch
                    placeholder="Selecione o cliente"
                    onChange={handleClientSearch}
                    className="text-darkBlue-700"
                    dropdownClassName="bg-darkBlue-100"
                    optionFilterProp="children"
                    filterOption={handleFilterOption}
                  >
                    {clients.map((client) => (
                      <Option key={client.code} value={client.code}>
                        {client.code} - {client.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                {/* 5. Nome do Cliente */}
                <Form.Item
                  name="clientName"
                  label="Nome do Cliente"
                  rules={[
                    { required: true, message: "Nome do cliente é obrigatório." },
                  ]}
                  className="col-span-1"
                >
                  <Input readOnly className="bg-gray-100 border-darkBlue-500" />
                </Form.Item>

                {/* 6. Morada */}
                <Form.Item
                  name="address"
                  label="Morada"
                  rules={[
                    { required: true, message: "Morada é obrigatória." },
                  ]}
                  className="col-span-1"
                >
                  <Input readOnly className="bg-gray-100 border-darkBlue-500" />
                </Form.Item>

                {/* 7. NUIT */}
                <Form.Item
                  name="nuit"
                  label="NUIT"
                  rules={[
                    { required: true, message: "NUIT é obrigatória." },
                  ]}
                  className="col-span-1"
                >
                  <Input readOnly className="bg-gray-100 border-darkBlue-500" />
                </Form.Item>
              </div>

              <Form.List name="items">
                {(fields, { add, remove }) => {
                  const columns = [
                    {
                      title: "Artigo",
                      dataIndex: "code",
                      key: "code",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "code"]}
                          rules={[{ required: true, message: "Campo obrigatório" }]}
                        >
                          <Select
                            showSearch
                            style={{ width: 120 }}
                            placeholder="Selecionar o artigo"
                            onChange={(value: string) => {
                              const article = articles.find((a) => a.code === value);
                              if (article) {
                                form.setFields([
                                  { name: ["items", index, "description"], value: article.name },
                                  { name: ["items", index, "unitPrice"], value: article.price },
                                ]);
                              }
                            }}
                            className="text-darkBlue-700"
                            dropdownClassName="bg-darkBlue-100"
                            optionFilterProp="children"
                            filterOption={handleFilterOption}
                          >
                            {articles.map((article) => (
                              <Option key={article.code} value={article.code}>
                                {article.code} - {article.name}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      ),
                    },
                    {
                      title: "Descrição",
                      dataIndex: "description",
                      key: "description",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "description"]}
                          rules={[{ required: true, message: "Descrição é obrigatória" }]}
                        >
                          <Input
                            className="bg-gray-100 border-darkBlue-500"
                            placeholder="Descrição do Artigo"
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      title: "Armazém",
                      dataIndex: "warehouse",
                      key: "warehouse",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "warehouse"]}
                          rules={[{ required: true, message: "Armazém é obrigatório" }]}
                        >
                          <Select
                            placeholder="Selecione o armazém"
                            className="text-darkBlue-700"
                            dropdownClassName="bg-darkBlue-100"
                            optionFilterProp="children"
                            filterOption={handleFilterOption}
                          >
                            {warehouseOptions.map((wh) => (
                              <Option key={wh} value={wh}>
                                {wh}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      ),
                    },
                    {
                      title: "Lote",
                      dataIndex: "batch",
                      key: "batch",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "batch"]}
                          className="w-32"
                        >
                          <Input placeholder="Opcional" className="border-darkBlue-500" />
                        </Form.Item>
                      ),
                    },
                    {
                      title: "Quantidade",
                      dataIndex: "quantity",
                      key: "quantity",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "quantity"]}
                          rules={[
                            { required: true, type: "number", min: 1, message: "Quantidade mínima 1" },
                          ]}
                        >
                          <Input
                            type="number"
                            min="1"
                            className="border-darkBlue-500"
                            style={{ width: 70 }}
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      title: "P.Unitário (MZN)",
                      dataIndex: "unitPrice",
                      key: "unitPrice",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "unitPrice"]}
                          rules={[
                            { required: true, type: "number", min: 0, message: "Preço não pode ser negativo" },
                          ]}
                        >
                          <Input
                            type="number"
                            step="0.01"
                            className="border-darkBlue-500"
                            style={{ width: 120 }}
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      title: "Desconto (%)",
                      dataIndex: "discount",
                      key: "discount",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "discount"]}
                          initialValue={0}
                          className="w-24"
                        >
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            className="border-darkBlue-500"
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      title: "IVA (%)",
                      dataIndex: "iva",
                      key: "iva",
                      render: (_: any, __: any, index: number) => (
                        <Form.Item
                          name={["items", index, "iva"]}
                          initialValue={0}
                          className="w-24"
                        >
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            className="border-darkBlue-500"
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      title: "Ação",
                      key: "action",
                      render: (_: any, __: any, index: number) => (
                        <Button
                          type="link"
                          onClick={() => remove(index)}
                          className="text-red-500"
                        >
                          Remover
                        </Button>
                      ),
                    },
                  ];

                  return (
                    <>
                      <Table
                        dataSource={fields}
                        columns={columns}
                        pagination={false}
                        rowKey={(record) => record.key}
                        className="mb-4"
                        scroll={{ x: 'max-content' }}
                        bordered
                      />

                      <Form.Item>
                        <Button
                          type="dashed"
                          onClick={() => add()}
                          block
                          className="bg-darkBlue-200 hover:bg-darkBlue-300"
                        >
                          Adicionar Item
                        </Button>
                      </Form.Item>
                    </>
                  );
                }}
              </Form.List>

              <div className="bg-darkBlue-50 p-4 rounded mt-6">
                <h2 className="text-xl font-bold mb-4 text-darkBlue-700">Resumo do Documento</h2>
                <div className="flex flex-col">
                  <div className="flex justify-between">
                    <span>Merchandise/Serviço:</span>
                    <span>{summary.merchandise.toFixed(2)} MZN</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IVA:</span>
                    <span>{summary.iva.toFixed(2)} MZN</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Desconto:</span>
                    <span>{summary.discount.toFixed(2)} MZN</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Total:</span>
                    <span>{summary.total.toFixed(2)} MZN</span>
                  </div>
                </div>
              </div>
            </TabPane>

            {/* Tab 3: Condições & Logística */}
            <TabPane tab="Condições & Logística" key="3">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 5. Condições de Pagamento */}
                <Form.Item
                  name="paymentCondition"
                  label="Condições de Pagamento"
                  rules={[{ required: true, message: "Selecione a condição de pagamento" }]}
                  className="col-span-2"
                >
                  <Select
                    placeholder="Selecione a condição de pagamento"
                    className="text-darkBlue-700"
                    dropdownClassName="bg-darkBlue-100"
                    optionFilterProp="children"
                    filterOption={handleFilterOption}
                  >
                    {paymentConditions.map((cond, index) => (
                      <Option key={index} value={`${cond.type} - ${cond.form}`}>
                        {cond.type} - {cond.form}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                {/* 6. Carga/Descarga */}
                <Form.Item
                  name="loadingLocation"
                  label="Local de Carregamento"
                  rules={[{ required: true, message: "Local de carregamento é obrigatório" }]}
                  className="col-span-2"
                >
                  <Input
                    placeholder="Local de Carregamento"
                    className="border-darkBlue-500"
                  />
                </Form.Item>
                <Form.Item
                  name="unloadingLocation"
                  label="Local de Descarregamento"
                  rules={[{ required: true, message: "Local de descarregamento é obrigatório" }]}
                  className="col-span-2"
                >
                  <Input
                    placeholder="Local de Descarregamento"
                    className="border-darkBlue-500"
                  />
                </Form.Item>
              </div>
            </TabPane>
          </Tabs>

          {/* Botão de Submissão */}
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Enviar Venda
            </Button>
          </Form.Item>
        </Form>
      </div>
    </ErpLayout>
  );
};

export default SalesForm;
