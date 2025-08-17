"use client";

import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  Table,
  message,
  Drawer,
  Tabs,
} from "antd";
import {
  SaveOutlined,
  PrinterOutlined,
  FileAddOutlined,
  DeleteOutlined,
  FileSearchOutlined,
} from "@ant-design/icons";
import ErpLayout from "@/components/admin/erpl4tout";

import {jwtDecode} from "jwt-decode"; // Importação corrigida
import { v4 as uuidv4 } from 'uuid'; // Importação para gerar chaves únicas
import { generatePrintContent } from "./print";
import TabPane from "antd/es/tabs/TabPane";

// Defina a interface para o token decodificado
interface DecodedToken {
  id: number; // Identificador do usuário como número
  exp?: number; // Campo de expiração opcional
  // Adicione outros campos se necessário
}

const { Option } = Select;

// Definições de tipos para Artigo, Armazem, Fornecedor e Serie
interface Artigo {
  codigo: string;
  descricao: string;
  nome: string;
  // Adicione outros campos conforme necessário
}

interface Armazem {
  id: number;
  codigo: string;
  descricao: string;
  // Adicione outros campos conforme necessário
}

interface Fornecedor {
  id: number;
  codigo: string;
  nome: string;
  morada: string;
  nuit: string;
  // Adicione outros campos conforme necessário
}

interface Serie {
  id: number;
  ano: string;
}

// Definição do tipo para cada linha da tabela de itens
interface ItemRow {
  key: string;
  artigoId?: string; // Mantido como string se o backend espera 'codigo'
  warehouseId?: number; // Alterado para number
  description: string;
  lot?: string;
  quantity: number;
  purchaseValue: number;
  unit: string;
}

// Definição do tipo para rascunhos
interface Draft {
  id: string;
  documentType: string;
  documentNumber: number | null;
  items: ItemRow[];
  total: number;
  currency: string;
}

const ComprasForm: React.FC = () => {
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE
  const [data, setData] = useState<ItemRow[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("MT");
  const [documentNumber, setDocumentNumber] = useState<number | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [documentType, setDocumentType] = useState<string>(""); 
  const [drafts, setDrafts] = useState<Draft[]>([]); // Estado para armazenar rascunhos
  const [visible, setVisible] = useState<boolean>(false); // Estado para controle do drawer
  const [form] = Form.useForm();
  const [userId, setUserId] = useState<number | null>(null);

  // Estados para armazenar dados do banco
  const [artigos, setArtigos] = useState<Artigo[]>([]);
  const [armazens, setArmazens] = useState<Armazem[]>([]);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [series, setSeries] = useState<Serie[]>([]);
  const [companyId, setCompanyId] = useState<any>();

  // Função para debugar estados
  const debugState = () => {
    console.log("=== Estado Atual ===");
    console.log("Data:", data);
    console.log("Selected Currency:", selectedCurrency);
    console.log("Document Number:", documentNumber);
    console.log("Total:", total);
    console.log("Document Type:", documentType);
    console.log("Drafts:", drafts);
    console.log("User ID:", userId);
    console.log("Artigos:", artigos);
    console.log("Armazens:", armazens);
    console.log("Fornecedores:", fornecedores);
    console.log("Series:", series);
    console.log("====================");
  };


  useEffect(() => {
    const company = JSON.parse(localStorage.getItem("companyData") || "");
    try {
      if (company) {
        setCompanyId(company.id);
        
      }
    } catch (error) {
      console.log(error);
    }
  }, [companyId]);
  useEffect(() => {
    const token = localStorage.getItem("token"); // Substitua 'token' pela chave correta, se necessário
    console.log("Token encontrado:", token); // Log para depuração
    if (token) {
      try {
        const decoded: DecodedToken = jwtDecode(token);
        setUserId(decoded.id);
        console.log("User ID decodificado:", decoded.id); // Opcional: para verificar se está correto
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
        message.error("Token inválido. Por favor, faça login novamente.", 3);
        // Opcional: Redirecionar para a página de login
        window.location.href = "/login";
      }
    } else {
      console.warn("Token não encontrado no localStorage.");
      message.warning("Usuário não autenticado. Por favor, faça login.", 3);
      // Opcional: Redirecionar para a página de login
      window.location.href = "/login";
    }
  }, []);

  useEffect(() => {
    if (userId) {
      console.log("Iniciando busca de dados para userId:", userId);
      // Carregar rascunhos do localStorage ao montar o componente
      const storedDrafts = localStorage.getItem("drafts");
      if (storedDrafts) {
        const parsedDrafts: Draft[] = JSON.parse(storedDrafts);
        // Assegure-se de que cada rascunho possui um ID único
        const draftsWithIds = parsedDrafts.map((draft) => ({
          ...draft,
          id: draft.id || uuidv4(), // Adiciona um ID se não existir
          items: draft.items.map((item) => ({
            ...item,
            key: item.key || uuidv4(), // Assegura que cada item tenha uma chave única
            // Assegura que warehouseId seja um número
            warehouseId: typeof item.warehouseId === 'string' ? parseInt(item.warehouseId) : item.warehouseId,
          })),
        }));
        setDrafts(draftsWithIds);
        console.log("Rascunhos carregados do localStorage:", draftsWithIds);
      }

      // Buscar dados do banco
      fetchArtigos();
      fetchArmazens();
      fetchFornecedores();
      fetchSeries();
    }
  }, [userId]);

  const fetchArtigos = async () => {
    try {
      console.log("Buscando artigos...");
      const res = await fetch(`${URL_BASE}/artigos`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Artigo[] = await res.json();
        setArtigos(data);
        console.log("Artigos carregados:", data);
      } else {
        throw new Error('Erro ao buscar artigos');
      }
    } catch (error) {
      console.error("Erro em fetchArtigos:", error);
      message.error('Não foi possível carregar os artigos.');
    }
  };

  const fetchArmazens = async () => {
    try {
      console.log("Buscando armazéns para userId:", userId);
      const res = await fetch(`${URL_BASE}/armazens/${companyId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Armazem[] = await res.json();
        setArmazens(data);
        console.log("Armazéns carregados:", data);
      } else {
        throw new Error('Erro ao buscar armazéns');
      }
    } catch (error) {
      console.error("Erro em fetchArmazens:", error);
      message.error('Não foi possível carregar os armazéns.');
    }
  };

  const fetchFornecedores = async () => {
    try {
      console.log("Buscando fornecedores para userId:", userId);
      const res = await fetch(`${URL_BASE}/fornecedores/${companyId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Fornecedor[] = await res.json();
        setFornecedores(data);
        console.log("Fornecedores carregados:", data);
      } else {
        throw new Error('Erro ao buscar fornecedores');
      }
    } catch (error) {
      console.error("Erro em fetchFornecedores:", error);
      message.error('Não foi possível carregar os fornecedores.');
    }
  };

  const fetchSeries = async () => {
    try {
      console.log("Buscando séries para userId:", userId);
      const res = await fetch(`${URL_BASE}/series/${companyId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
        },
      });
      if (res.ok) {
        const data: Serie[] = await res.json();
        setSeries(data);
        console.log("Séries carregadas:", data);
      } else {
        throw new Error('Erro ao buscar séries');
      }
    } catch (error) {
      console.error("Erro em fetchSeries:", error);
      message.error('Não foi possível carregar as séries.');
    }
  };

  const columns = [
    {
      title: "Artigo",
      dataIndex: "artigoId",
      render: (artigoId: string | undefined, record: ItemRow) => (
        <Select
          value={artigoId}
          onChange={(value) => handleSelectChange(value, record.key, "artigoId")}
          style={{ width: '100%' }}
          placeholder="Selecione o Artigo"
          // allowClear // Removido para evitar chaves duplicadas
        >
          {artigos.map((artigo) => (
            <Option key={artigo.codigo} value={artigo.codigo}>
             {artigo.descricao}
            </Option>
          ))}
        </Select>
      ),
      width: '15%',
    },
    {
      title: "Armazém",
      dataIndex: "warehouseId",
      render: (warehouseId: number | undefined, record: ItemRow) => (
        <Select
          value={warehouseId}
          onChange={(value) => handleSelectChange(value, record.key, "warehouseId")}
          style={{ width: '100%' }}
          placeholder="Selecione o Armazém"
          // allowClear // Removido para evitar chaves duplicadas
        >
          {armazens.map((armazem) => (
            <Option key={armazem.id} value={armazem.id}>
            {armazem.descricao}
            </Option>
          ))}
        </Select>
      ),
      width: '15%',
    },
    {
      title: "Descrição",
      dataIndex: "description",
      render: (text: string, record: ItemRow) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e, record.key, "description")}
          placeholder="Descrição do Item"
        />
      ),
      width: '20%',
    },
    {
      title: "Lote",
      dataIndex: "lot",
      render: (text: string | undefined, record: ItemRow) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e, record.key, "lot")}
          placeholder="Lote (Opcional)"
        />
      ),
      width: '10%',
    },
    {
      title: "Quantidade",
      dataIndex: "quantity",
      render: (text: number, record: ItemRow) => (
        <Input
          type="number"
          value={text}
          onChange={(e) => handleInputChange(e, record.key, "quantity")}
          placeholder="Quantidade"
        />
      ),
      width: '10%',
    },
    {
      title: "V/Compra",
      dataIndex: "purchaseValue",
      render: (text: number, record: ItemRow) => (
        <Input
          type="number"
          value={text}
          onChange={(e) => handleInputChange(e, record.key, "purchaseValue")}
          placeholder="Valor de Compra"
        />
      ),
      width: '15%',
    },
    {
      title: "Unid.",
      dataIndex: "unit",
      render: (text: string, record: ItemRow) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e, record.key, "unit")}
          placeholder="Unidade"
        />
      ),
      width: '10%',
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
          
       
          />
        </Form.Item>
      ),
    },
    {
      title: "Ações",
      dataIndex: "actions",
      render: (_: any, record: ItemRow) => (
        <Button
          type="link"
          onClick={() => handleRemoveRow(record.key)}
          icon={<DeleteOutlined />}
          danger
        />
      ),
      width: '5%',
    },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    key: string,
    field: keyof Omit<ItemRow, 'key'>
  ) => {
    const value = field === 'quantity' || field === 'purchaseValue' 
      ? Number(e.target.value) 
      : e.target.value;
    
    const newData = data.map((item) => {
      if (item.key === key) {
        const updatedItem = { ...item, [field]: value };
        console.log(`Linha ${key} atualizada via handleInputChange:`, updatedItem); // Log adicional
        return updatedItem;
      }
      return item;
    });
    setData(newData);
    calculateTotal(newData);
    console.log(`Campo ${field} atualizado para ${value} na linha ${key}`);
    debugState();
  };

  const handleSelectChange = (
    value: string | number | undefined, 
    key: string, 
    field: keyof Omit<ItemRow, 'key'>
  ) => {
    console.log(`handleSelectChange chamada com value: ${value}, key: ${key}, field: ${field}`);
    
    const newData = data.map((item) => {
      if (item.key === key) {
        const updatedItem = { ...item, [field]: value };
        console.log(`Linha ${key} atualizada via handleSelectChange:`, updatedItem); // Log adicional
        return updatedItem;
      }
      return item;
    });
    setData(newData);
    calculateTotal(newData);
    console.log(`Campo ${field} selecionado para ${value} na linha ${key}`);
    debugState();
  };

  const handleAddRow = () => {
    const newRow: ItemRow = {
      key: uuidv4(), // Garante uma chave única
      artigoId: undefined,
      warehouseId: undefined,
      description: "",
      lot: "",
      quantity: 0,
      purchaseValue: 0,
      unit: "",
    };
    setData([...data, newRow]);
    console.log("Nova linha adicionada:", newRow);
    debugState();
  };

  const handleRemoveRow = (key: string) => {
    const newData = data.filter((item) => item.key !== key);
    setData(newData);
    calculateTotal(newData);
    message.success("Linha removida com sucesso!");
    console.log(`Linha removida: key=${key}`);
    debugState();
  };

  const handleSave = async () => {
    try {
      console.log("Validando campos do formulário...");
      const values = await form.validateFields();
      console.log("Campos validados com sucesso:", values);
      
      // Verificar se há pelo menos um item
      if (data.length === 0) {
        message.error("Adicione pelo menos um item à compra.");
        console.warn("Tentativa de salvar compra sem itens.");
        return;
      }

      // Verificar se todos os itens têm artigoId e warehouseId
      const itensInvalidos = data.filter(item => item.artigoId === undefined || item.warehouseId === undefined);
      if (itensInvalidos.length > 0) {
        message.error("Todos os itens devem ter Artigo e Armazém selecionados.");
        console.warn("Itens com artigoId ou warehouseId inválidos:", itensInvalidos);
        return;
      }

      // Verificar se userId está disponível
      if (userId === null) {
        message.error("Usuário não autenticado. Por favor, faça login novamente.", 3);
        console.error("User ID está null.");
        return;
      }

      // Construir o objeto de dados para enviar ao backend
      const formData = {
        user_id: userId, // Incluir userId
        documentType: values.documentType,
        documentNumber: documentNumber,
        seriesId: values.series, // Enviar seriesId
        emissionDate: values.emissionDate.format("YYYY-MM-DD"),
        supplierCode: values.supplierCode,
        supplierName: values.supplierName,
        address: values.address,
        nuit: values.nuit,
        loadLocationId: values.loadLocation, // Agora será armazem.id (number)
        unloadLocationId: values.unloadLocation, // Agora será armazem.id (number)
        currency: selectedCurrency,
        externalDocNumber: values.externalDocNumber,
        total,
        items: data.map(item => ({
          description: item.description,
          lot: item.lot || null,
          quantity: item.quantity,
          purchaseValue: item.purchaseValue,
          unit: item.unit,
          warehouseId: item.warehouseId, // Número
          artigoId: item.artigoId, // String, assumindo que o backend aceita 'codigo'
        })),
      };

      console.log("Dados a serem enviados ao backend:", formData);

      // Enviar dados ao backend
      const res = await fetch(`${URL_BASE}/compras`, { // Verifique se esta rota está correta
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem("token")}`, // Adiciona o token se necessário
        },
        body: JSON.stringify(formData),
      });

      console.log("Resposta do servidor:", res);

      if (res.ok) {
        const responseData = await res.json();
        console.log("Dados retornados do backend:", responseData);
        message.success("Compra salva com sucesso!");
        // Resetar o formulário e estado
        form.resetFields();
        setData([]);
        setTotal(0);
        setDocumentNumber(null);
        // Atualizar o número do documento após criação (se necessário)
        if (responseData.compraId) {
          setDocumentNumber(responseData.compraId);
          console.log("Document Number atualizado para:", responseData.compraId);
        }
      } else {
        const errorData = await res.json();
        console.error("Erro ao salvar compra:", errorData);
        message.error(errorData.error || "Erro ao salvar a compra.");
      }
    } catch (error: any) {
      console.error("Erro em handleSave:", error);
      message.error(error.message || "Erro ao salvar a compra.");
    }
  };

  const handleDraftSave = () => {
    const draft: Draft = {
      id: uuidv4(), // Garante um ID único para o rascunho
      documentType,
      documentNumber,
      items: data,
      total,
      currency: selectedCurrency,
    };
    const updatedDrafts = [...drafts, draft];
    setDrafts(updatedDrafts);
    localStorage.setItem("drafts", JSON.stringify(updatedDrafts));
    message.success("Rascunho salvo com sucesso!");
    console.log("Rascunho salvo:", draft);
    debugState();
  };

  const handlePrint = () => {
    if (!documentNumber) {
      message.error("Salve a compra antes de imprimir.");
      console.warn("Tentativa de imprimir compra sem salvar.");
      return;
    }
    const printContent = generatePrintContent(documentType, documentNumber, data, total, selectedCurrency);
    console.log("Conteúdo para impressão:", printContent);
    const newWindow = window.open("", "_blank");
    
    if (newWindow) {
      newWindow.document.write(printContent);
      newWindow.document.close();
      newWindow.print();
      console.log("Janela de impressão aberta e comando de impressão enviado.");
    } else {
      message.error("Não foi possível abrir a janela de impressão.");
      console.error("Falha ao abrir a janela de impressão.");
    }
  };

  const calculateTotal = (data: ItemRow[]) => {
    const totalValue = data.reduce((acc, item) => acc + (item.purchaseValue || 0) * (item.quantity || 0), 0);
    setTotal(totalValue);
    console.log("Total recalculado:", totalValue);
    debugState();
  };

  const handleCurrencyChange = (value: string) => {
    setSelectedCurrency(value);
    console.log("Moeda selecionada:", value);
    debugState();
  };

  const handleDocumentTypeChange = (value: string) => {
    setDocumentType(value);
    console.log("Tipo de Documento selecionado:", value);
    debugState();
  };

  const showDrawer = () => {
    setVisible(true);
    console.log("Drawer de rascunhos aberto.");
  };

  const onClose = () => {
    setVisible(false);
    console.log("Drawer de rascunhos fechado.");
  };

  return (

      <div className="container mx-auto  rounded-lg md:shadow-md  md:border">
        <h2 className="text-xl font-semibold mb-4">Compras</h2>
        <div className="flex justify-between mb-6">

        <div className=" fixed bottom-0 w-full flex p-3 gap-5 z-50 bg-slate-200">
        <Button type="default" icon={<FileAddOutlined />} onClick={handleAddRow}>

            </Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>

            </Button>
            <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
    
            </Button>
            <Button type="default" onClick={handleDraftSave} >

            </Button>
            <Button type="default" icon={<FileSearchOutlined />} onClick={showDrawer}>
           
            </Button>
  
</div>
          <div className="md:flex gap-5 flex-wrap hidden">
            <Button type="default" icon={<FileAddOutlined />} onClick={handleAddRow}>
              Novo
            </Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>
              Gravar
            </Button>
            <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
              Gravar e Imprimir
            </Button>
            <Button type="default" onClick={handleDraftSave}>
              Salvar como Rascunho
            </Button>
            <Button type="default" icon={<FileSearchOutlined />} onClick={showDrawer}>
              Ver Rascunhos
            </Button>
          </div>
          <div>
            <Select defaultValue="Outras Funções" style={{ width: 200 }}>
              <Option value="desbloquear">Desbloquear</Option>
              <Option value="converter">Converter</Option>
              <Option value="estornar">Estornar</Option>
            </Select>
          </div>
        </div>
        <Form layout="vertical" form={form}>

          <Tabs defaultActiveKey="1" type="card">
            <TabPane tab="Documentos" key={1}>
              <div className=" grid grid-cols-2 gap-5">
              <Form.Item 
              label="Tipo de Documento" 
              name="documentType" 
              rules={[{ required: true, message: 'Selecione o tipo de documento!' }]}
             >
               <Select onChange={handleDocumentTypeChange} placeholder="Selecione o Tipo de Documento">
                <Option value="V/Factura">V/Factura</Option>
                <Option value="V/VD">V/VD</Option>
                <Option value="V/Factura/Recibo">V/Factura/Recibo</Option>
                <Option value="V/Guia de Marcha">V/Guia de Marcha</Option>
                <Option value="V/Nota de Crédito">V/Nota de Crédito</Option>
                <Option value="V/Nota de Débito">V/Nota de Débito</Option>
                <Option value="V/Encomenda">V/Encomenda</Option>
                </Select>
               </Form.Item>
              <Form.Item label="Número do Documento" required>
              <Input value={documentNumber || ''} placeholder="Automático" readOnly />
               </Form.Item>
            <Form.Item 
              label="Série" 
              name="series" 
              rules={[{ required: true, message: 'Selecione a série!' }]}
            >
              <Select placeholder="Selecione a Série">
                {series.map((serie) => (
                  <Option key={serie.id} value={serie.id}>
                    {serie.ano}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item 
              label="Data de Emissão" 
              name="emissionDate" 
              rules={[{ required: true, message: 'Selecione a data de emissão!' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
              </div>
        
            <Button 
            type="link" 
            onClick={handleAddRow} 
            icon={<FileAddOutlined />} 
            style={{ marginBottom: '10px' }}
          >
            Adicionar Artigo
          </Button>
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            scroll={{ x: "max-content" }}
            rowKey="key" // Assegure-se de que 'key' é único e nunca 'null'
            bordered
          />
          <div className="mt-6 w-full p-4 bg-gray-100 rounded-lg flex flex-col justify-end items-end">
            <div className="w-52">
              <p>
                <strong>Resumo</strong> 
              </p>
              <p><span className="font-bold">Valor:</span> {total.toFixed(2)} {selectedCurrency}</p>
              <p><span className="font-bold">IVA:</span> 0.00 {selectedCurrency}</p>
              <p><span className="font-bold">Valor Total:</span> {total.toFixed(2)} {selectedCurrency}</p>
            </div>
          </div>
            </TabPane>
            <TabPane tab="Dados do Fornecedor" key={2}>
            <div className=" grid grid-cols-2 gap-5">
            <Form.Item 
              label="Código do Fornecedor" 
              name="supplierCode" 
              rules={[{ required: true, message: 'Insira o código do fornecedor!' }]}
            >
              <Select
                showSearch
                placeholder="Selecione o fornecedor"
                optionFilterProp="children"
                onChange={(value) => {
                  const fornecedor = fornecedores.find(f => f.codigo === value);
                  if (fornecedor) {
                    form.setFieldsValue({
                      supplierName: fornecedor.nome,
                      address: fornecedor.morada, // Corrigido para usar 'morada' ao invés de 'distrito'
                      nuit: fornecedor.nuit,
                    });
                    console.log("Fornecedor selecionado:", fornecedor);
                  }
                }}
                filterOption={(input, option) =>
                  (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                }
              >
                {fornecedores.map((fornecedor) => (
                  <Option key={fornecedor.codigo} value={fornecedor.codigo}>
                    {fornecedor.codigo} - {fornecedor.nome}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item label="Nome do Fornecedor" name="supplierName">
              <Input disabled />
            </Form.Item>
            <Form.Item label="Morada" name="address">
              <Input disabled />
            </Form.Item>
            <Form.Item label="Nuit" name="nuit">
              <Input disabled />
            </Form.Item>
            </div>
            </TabPane>
            <TabPane tab="Carga" key={3}>
            <div className=" grid grid-cols-2 gap-5">
            <Form.Item 
              label="Local de Carga" 
              name="loadLocation" 
              rules={[{ required: true, message: 'Selecione o local de carga!' }]}
            >
              <Select placeholder="Selecione o Local de Carga">
                {armazens.map((armazem) => (
                  <Option key={armazem.id} value={armazem.id}>
                    {armazem.codigo}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item 
              label="Local de Descarrega" 
              name="unloadLocation" 
              rules={[{ required: true, message: 'Selecione o local de descarrega!' }]}
            >
              <Select placeholder="Selecione o Local de Descarrega">
                {armazens.map((armazem) => (
                  <Option key={armazem.id} value={armazem.id}>
                    {armazem.codigo} - {armazem.descricao}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item 
              label="Moeda" 
              name="currency" 
              rules={[{ required: true, message: 'Selecione a moeda!' }]}
            >
              <Select defaultValue="MT" onChange={handleCurrencyChange}>
                <Option value="MT">MT</Option>
                <Option value="USD">USD</Option>
              </Select>
            </Form.Item>
            <Form.Item 
              label="Número do Documento Externo" 
              name="externalDocNumber" 
              rules={[{ required: true, message: 'Insira o número do documento externo!' }]}
            >
              <Input placeholder="Número Externo" />
            </Form.Item>
            </div>
            </TabPane>
          </Tabs>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        

           
          </div>
        
        </Form>
        {/* Drawer para mostrar rascunhos */}
        <Drawer
          title="Rascunhos"
          placement="right"
          onClose={onClose}
          visible={visible}
          width={400}
        >
          {drafts.length === 0 ? (
            <p>Não há rascunhos existentes.</p>
          ) : (
            <ul className="list-disc pl-4">
              {drafts.map((draft) => (
                <li key={draft.id} className="mb-4">
                  <strong>Tipo de Documento:</strong> {draft.documentType}<br />
                  <strong>Número do Documento:</strong> {draft.documentNumber || 'Automático'}<br />
                  <strong>Total:</strong> {draft.total.toFixed(2)} {draft.currency}
                  {/* Opcional: adicionar botões para restaurar ou deletar rascunhos */}
                </li>
              ))}
            </ul>
          )}
        </Drawer>
      </div>
    
  );
};
export default ComprasForm;
