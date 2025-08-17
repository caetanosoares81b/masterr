
"use client";
import { Select, Input, Button, Table, message, AutoComplete } from 'antd';
import { SaveOutlined, FileOutlined, PrinterOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import axios from 'axios'; // Importando axios

import AdminLayout from '@/components/admin/layout';
import { debounce } from 'lodash';

import { decode } from 'jsonwebtoken';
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

interface FaturaProps {
  services: Service[];
  clientInfo: ClientInfo;
  invoiceData: InvoiceData;
  valor: string;
}

interface InvoiceItem {
  descricao:string ;
  key: number;
  description: string;
  quantity: number;
  price: number;
  discount: number;
  total: number;
  
}

interface Cliente {
  id: number;
  nome: string;
  ni:string
}
interface DecodedToken {
  id:string,
  perfil: string;
  email: string;
  exp: number;  // Para controlar a expiração do token
}
interface Company{
  id:string,
  name:string,
  city:string,
  country:string,
  phone:string,
  logo:string,
  email:string,
  nuit:string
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
  const [options, setOptions] = useState<{ value: string; label: string; dt:string }[]>([]);
  const [selectedOption, setSelectedOption] = useState<Cliente | null>(null);
  const [desc, setDesc] = useState<any>()
  const [nifV, setNifV] =useState<any>()
  const [descricao , setDescricao ]=useState<any>('')
  const [item, setItem]= useState<any>([])
  const [itemComp, setItemComp]= useState<any>([])
  const [services, setServices] = useState<Service[]>([]);
  const [clientInfo, setClientInfo] = useState<any>();
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [valor, setValor] = useState<string>('');
  const [data, setData]=useState<any>()
  const [user, setUser] = useState<DecodedToken | null>(null); 
  const [companys,setCompanys]=useState<Company | null>(null)
  const [companynme, setCompanyName] = useState<string>()
  const [dataUser, setDaUser] = useState<string[]>([])
  useEffect(() => {
    const token = localStorage.getItem("user");  // Recupera o token JWT armazenado

    if (token) {
      try {
        // Decodifica o token e extrai os dados
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
   
        if (decodedUser) {
          setUser(decodedUser);  // Define os dados do usuário no estado
          console.log(user?.id)
         
        }
     
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);


  useEffect(() => {
    const token = localStorage.getItem("user");  // Recupera o token JWT armazenado

    if (token) {
      try {
        // Decodifica o token e extrai os dados
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
 

        if (decodedUser) {
          setUser(decodedUser); console.log(user) // Define os dados do usuário no estado
          axios.get(`https://csssoftw4re4pi2-11.onrender.com/api/companies/${decodedUser.id}`,)
          .then((response)=>{
            const dt = Array.isArray(response.data) ? response.data[0]: response.data;
            console.log(response.data)
            setCompanys(dt)          
          })
          .catch((err)=>{
            console.log(err)
          })
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }

  }, []);
  const handleDelete = (key: React.Key) => {
    setItems(items.filter(item => item.key !== key));
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      key: items.length + 1,
      description: desc,
      quantity: 1,
      price: 0,
      discount: 0,
      total: 0,
      descricao: ''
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
        const response = await axios.get('https://csssoftw4re4pi2-11.onrender.com/clientes/autocomplete', { params: { q: query } });
        const fetchedClientes = response.data as Cliente[];
       

        setOptions(fetchedClientes.map(cliente => ({
          value: cliente.id.toString(),
          label: cliente.nome,
          dt:nif
          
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

  const vis =async ()=>{
   
   
   
    try {
      const response = await axios.get(`https://csssoftw4re4pi2-11.onrender.com/api/faturas/${companys?.id}`);
      console.log(response.data)
      console.log("err")
      const { itens, cliente, id: invoiceId, total, documentType, series, number, createdAt, company}:any = response.data;
      setData(createdAt)
      console.log(createdAt)
      setClientInfo(cliente)
      setServices(itens)
      setValor(total)
      setItem(itens)
      setItemComp(company)

      
      setShowInvoice(true)
    } catch (err) {
      console.error('Erro ao buscar fatura:', err);
      console.log(err)
    }
  }

  const handleSelect = (value: string) => {
    const cliente = options.find(option => option.value === value);
    setSelectedOption(cliente ? { id: parseInt(value), nome: cliente.label, ni:cliente.dt } : null);
    if (cliente) {
      setClientName(cliente.label); // Defina o nome do cliente
      setNifV(cliente.dt)
    }
  };

  const saveInvoice = async () => {
    console.log(companys)
    try {
      const response = await axios.post('https://csssoftw4re4pi2-11.onrender.com/api/faturas', {
        documentType,
        series,
        number,
        client,
        clientName,
        nif,
        items,
        clienteId:0,
        companiesId:companys?.id,
        descricao ,
        
      });
    console.log("errro", user)
      if (response.status === 200) {
        
        message.success('Fatura guardada com sucesso!');
      } else {
        message.error('Erro ao guardar a fatura: ');
      }
    } catch (error:any) {
      if (error.response) {
        // A resposta do servidor indica um erro
        message.error('Erro ao guardar a fatura: ' + error.response.data.message);
      } else if (error.request) {
        // A requisição foi feita, mas não houve resposta
        message.error('Erro: Nenhuma resposta recebida do servidor.');
      } else {
        // Alguma outra coisa causou um erro
        message.error('Erro ao guardar a fatura: ' + error.message);
      }
    }
  };;
  const demiId =4

  const calculateTotals = () => {
    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity) - item.discount, 0);
    const iva = subtotal * 0.17; // 17% de IVA
    const total = subtotal + iva;
    return { subtotal, iva, total };
  };
  
  const visu = async () => {
   
  };
  const columns = [
    {
      title: 'Descrição',
      dataIndex: 'description',
      key: 'description',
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
      title: 'Qtd',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (text: number, record: InvoiceItem) => (
        <Input
          value={text}
          className="w-16"
          onChange={(e) => {
            const newQuantity = Number(e.target.value);
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, quantity: newQuantity };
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
          value={text}
          className="w-24"
          onChange={(e) => {
            const newPrice = Number(e.target.value);
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, price: newPrice, total: newPrice * item.quantity - item.discount };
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
          value={text}
          className="w-16"
          onChange={(e) => {
            const newDiscount = Number(e.target.value);
            const updatedItems = items.map(item => {
              if (item.key === record.key) {
                return { ...item, discount: newDiscount, total: item.price * item.quantity - newDiscount };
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
      render: (text: number) => <span>{text.toFixed(2)} MT</span>,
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

  const { subtotal, iva, total } = calculateTotals();

  return (
    <AdminLayout/>
      
  );
}