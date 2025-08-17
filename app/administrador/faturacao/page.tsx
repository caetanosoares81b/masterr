"use client";
import { Select, Input, Button, Table, message } from 'antd';
import { SaveOutlined, FileOutlined, PrinterOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import axios from 'axios'; 
import AdminLayout from '@/components/admin/layout';
import { debounce } from 'lodash';
import { decode } from 'jsonwebtoken';

import InvoicePreview from '@/components/InvoiceView';

const { Option } = Select;

interface Service {
  id: number;
  descricao: string;
  quantidade: number;
  preco: number;
  desconto: number;
  total: number;
}

interface ClientInfo {
  nome: string;
  telefone: string;
  endereco: string;
  email: string;
  nif: string;
}

interface InvoiceData {
  date: string;
  number: string;
}

interface InvoiceItem {
  descricao: string;
  key: number;
  quantity: number;
  price: number;
  discount: number;
  total: number;
  
}

interface Cliente {
  id: number;
  nome: string;
  ni: string;
}

interface DecodedToken {
  id: string;
  perfil: string;
  email: string;
  exp: number;
}

interface Company {
  id: string;
  name: string;
  city: string;
  country: string;
  phone: string;
  logo: string;
  email: string;
  nuit: string;
}

interface Invoice {
  documentType: string;
  series: string;
  number: string;
  clientName: string;
  nif: string;
  vatRate: number;
  total: number;
  clienteId: number;
  companiesId: string;
}

interface InvoiceApiResponse {
  invoice: Invoice;
  cliente: Cliente;
  itens: InvoiceItem[];
}

export default function InvoiceForm() {
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [documentType, setDocumentType] = useState("FT - Factura");
  const [series, setSeries] = useState("SERIE1");
  const [number, setNumber] = useState("1");
  const [client, setClient] = useState("");
  const [clientName, setClientName] = useState("");
  const [nif, setNif] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);
  const [options, setOptions] = useState<{ value: string; label: string; dt: string }[]>([]);
  const [selectedOption, setSelectedOption] = useState<Cliente | null>(null);
  const [desc, setDesc] = useState<string>('');
  const [descricao, setDescricao] = useState<string>('');
  const [services, setServices] = useState<Service[]>([]);
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [valor, setValor] = useState<string>('');
  const [user, setUser] = useState<DecodedToken | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [itens, setItens] = useState<InvoiceItem[]>([]);

  const calculateTotals = () => {
    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity) - item.discount, 0);
    const iva = subtotal * 0.17; // 17% de IVA
    const total = subtotal + iva;
    return { subtotal, iva, total };
  };

  const { subtotal, iva, total } = calculateTotals();

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          setUser(decodedUser);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('user');

      if (token) {
        try {
          const decodedUser: DecodedToken = decode(token) as DecodedToken;

          if (decodedUser) {
            setUser(decodedUser);

            try {
              // Fetch company details
              const companyResponse = await axios.get(`https://csssoftw4re4pi2-11.onrender.com/api/companies/${decodedUser.id}`);
              const companyData = Array.isArray(companyResponse.data) ? companyResponse.data[0] : companyResponse.data;
              setCompany(companyData);

              // Fetch invoice details
              const invoiceResponse = await axios.get('https://lobster-app-e8hhf.ondigitalocean.app/api/invoices/4')
              .then((response)=>{
              const dt=  response.data as InvoiceApiResponse; // Asserção de tipo
                setInvoice(dt.invoice);
                setCliente(dt.cliente);
                setItens(dt.itens);
              })
              
             
              console.log(cliente)
            } catch (error) {
              console.error('Erro ao buscar dados:', error);
            }
          }
        } catch (error) {
          console.error('Erro ao decodificar o token:', error);
        }
      }
    };

    fetchData();
  }, []);

  const handleDelete = (key: React.Key) => {
    setItems(items.filter(item => item.key !== key));
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      key: items.length + 1,
      descricao: desc,
      quantity: 1,
      price: 0,
      discount: 0,
      total: 0,
    };
    setItems([...items, newItem]);
  };

  const createNewDocument = () => {
    setItems([]);
    setDocumentType("FT - Factura");
    setSeries("SERIE1");
    setNumber("1");
    setClient("");
    setClientName("");
    setNif("");
  };

  const fetchClientes = debounce(async (query: string) => {
    if (query.length > 2) {
      try {
        const response = await axios.get('https://lobster-app-e8hhf.ondigitalocean.app/api/clientes/autocomplete', { params: { q: query } });
        const fetchedClientes = response.data as Cliente[];
        setOptions(fetchedClientes.map(cliente => ({
          value: cliente.id.toString(),
          label: cliente.nome,
          dt: cliente.ni
        })));
      } catch (error) {
        console.error('Erro ao buscar clientes:', error);
      }
    } else {
      setOptions([]);
    }
  }, 300);

  const handleSearch = (value: string) => {
    fetchClientes(value);
  };
console.log(cliente,itens)
  const handleSelect = (value: string) => {
    const cliente = options.find(option => option.value === value);
    setSelectedOption(cliente ? { id: parseInt(value), nome: cliente.label, ni: cliente.dt } : null);
    if (cliente) {
      setClientName(cliente.label);
      setNif(cliente.dt);
    }
  };

  const saveInvoice = async () => {
    try {
      const response = await axios.post('https://lobster-app-e8hhf.ondigitalocean.app/api/faturas', {
        documentType,
        series,
        number,
        client,
        clientName,
        nif,
        items,
        clienteId: cliente?.id || 0,
        companiesId: company?.id || '',
        descricao,
      });
      if (response.status === 200) {
        message.success('Fatura guardada com sucesso!');
      } else {
        message.error('Erro ao guardar a fatura.');
      }
    } catch (error: any) {
      if (error.response) {
        message.error('Erro ao guardar a fatura: ' + error.response.data.message);
      } else if (error.request) {
        message.error('Erro: Nenhuma resposta recebida do servidor.');
      } else {
        message.error('Erro ao guardar a fatura: ' + error.message);
      }
    }
  };

  const columns = [
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
      render: (text: string, record: InvoiceItem) => (
        <Input
          value={record.descricao}
          onChange={(e) => {
            const newDescricao = e.target.value;
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, descricao: newDescricao };
              }
              return item;
            });
            setItems(updatedItems);
          }}
        />
      ),
    },
    {
      title: 'Quantidade',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (text: number, record: InvoiceItem) => (
        <Input
          type="number"
          value={text}
          onChange={(e) => {
            const newQuantity = Number(e.target.value);
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, quantity: newQuantity, total: (item.price * newQuantity) - item.discount };
              }
              return item;
            });
            setItems(updatedItems);
          }}
        />
      ),
    },
    {
      title: 'Preço',
      dataIndex: 'price',
      key: 'price',
      render: (text: number, record: InvoiceItem) => (
        <Input
          type="number"
          value={text}
          onChange={(e) => {
            const newPrice = Number(e.target.value);
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, price: newPrice, total: (newPrice * item.quantity) - item.discount };
              }
              return item;
            });
            setItems(updatedItems);
          }}
        />
      ),
    },
    {
      title: 'Desconto',
      dataIndex: 'discount',
      key: 'discount',
      render: (text: number, record: InvoiceItem) => (
        <Input
          type="number"
          value={text}
          onChange={(e) => {
            const newDiscount = Number(e.target.value);
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, discount: newDiscount, total: (item.price * item.quantity) - newDiscount };
              }
              return item;
            });
            setItems(updatedItems);
          }}
        />
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (text: number) => <span>{text.toFixed(2)}</span>,
    },
    {
      title: 'Ações',
      key: 'actions',
      render: (_: any, record: InvoiceItem) => (
        <Button
          type="link"
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.key)}
        />
      ),
    },
  ];

  return (
    <AdminLayout>
     <div className="mb-8">
      <div className="flex items-end justify-end mb-4">
        <Button
          icon={<FileOutlined />}
          className="mr-2"
          type="primary"
          style={{ backgroundColor: '#007BFF', borderColor: '#007BFF' }}
          onClick={createNewDocument}
        >
         
        </Button>
      
        <Button
          icon={<PrinterOutlined />}
          className="mr-2"
          style={{ backgroundColor: '#17A2B8', borderColor: '#17A2B8' }}
          onClick={e=>setShowInvoice(true)}
       
        >
          
        </Button>
      {  /* <Button
          icon={<EyeOutlined />}
          className="mr-2"
          style={{ backgroundColor: '#FFC107', borderColor: '#FFC107' }}
          onClick={e=>setShowInvoice(true)}
        >
        
        </Button>  */}
        <Button
          type="default"
          style={{ backgroundColor: '#6C757D', borderColor: '#6C757D', color: 'white' }}
       
        >
          Cancelar
        </Button>
      </div>
   
      </div>
      <div className="grid grid-cols-6 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Documento</label>
          <Select defaultValue={documentType} className="w-full text-slate-400 text-sm" onChange={value => setDocumentType(value)}>
            <Option value="FT - Factura">VD</Option>
            <Option value="FATREC - Fatura/Recibo">Fatura/Recibo</Option>
            <Option value="FATRECDEV - Devolução de Fatura/Recibo">Guia de Marcha</Option>
            <Option value="FATRECDEVRT - Devolução de Fatura/ReciboRetail">Proforma</Option>
            <Option value="FATRECRT - Fatura/ReciboRetail">Guia de Remessa</Option>
            <Option value="FS - Fatura Simplificada">Nota de Crédito
            </Option>

          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Série</label>
          <Select defaultValue={series} className="w-full" onChange={value => setSeries(value)}>
            <Option value="SERIE1">FT/2024</Option>
            <Option value="SERIE2">VD/2024</Option>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
          <Input defaultValue={number} onChange={e => setNumber(e.target.value)} />
        </div>
        
        <div className=' w-10'>
          <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
          <Input placeholder="Procurar ou (+) Novo" value={client} onChange={e => setClient(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
          <Input value={clientName} onChange={e => setClientName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">NIF</label>
          <Input value={nif} onChange={e => setNif(e.target.value)} />
        </div>
       
      </div>
      
      <Table columns={columns} dataSource={items} pagination={false} rowKey="key" />
      <Button onClick={addItem}>Adicionar Item</Button>
      <div className="flex justify-end mt-4">
        <div className="w-1/4">
          <div className="flex justify-between mb-2">
            <span className="text-gray-700">Subtotal:</span>
            <span className="font-semibold">{subtotal.toFixed(2)} MT</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-700">IVA (16%):</span>
            <span className="font-semibold">{iva.toFixed(2)} MT</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-700">Total:</span>
            <span className="font-semibold">{total.toFixed(2)} MT</span>
          </div>
        </div>
        {showInvoice? (<> <InvoicePreview
          visible={showInvoice}
          onClose={() => setShowInvoice(false)}
          invoice={{
            documentType: invoice?.documentType || '',
            series: invoice?.series || '',
            number: invoice?.number || '',
            clientName: invoice?.clientName || '',
            nif: invoice?.nif || '',
            clientInfo: clientInfo || {
              nome: '',
              telefone: '',
              endereco: '',
              email: '',
              nif: '',
            },
            sellerInfo: company ? {
              nome: company.name,
              telefone: company.phone,
              endereco: company.city,
              email: company.email,
              nif: company.nuit,
            } : {
              nome: '',
              telefone: '',
              endereco: '',
              email: '',
              nif: '',
            },
          }} items={items}
/>
</>):null }
      </div>
    </AdminLayout>
  );
}
