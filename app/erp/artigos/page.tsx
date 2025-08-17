/** @format */

"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  FilePdfFilled,
  LoadingOutlined,
  PrinterOutlined,
  SaveOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import {
  Button,
  Form,
  Typography,
  Space,
  message,
  Tabs,
  Table,
  Modal,
  Input,
  Popconfirm,
  Spin,
  Row,
  Col,
  Select,
  Divider,
  InputNumber,
  AutoComplete,
  Checkbox,
  UploadProps,
  Upload,
  Collapse,
  Dropdown,
  Menu,
  theme,
  Avatar,
} from "antd";
import { CheckboxChangeEvent } from "antd/es/checkbox";
import { RcFile } from "antd/es/upload";
import DatePicker from "antd/lib/date-picker";

import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { printAllFormData, printFormData } from "./components/print";
import { decode } from "jsonwebtoken";
import { useLanguage } from "@/app/context/LanguageContext";
import { set } from "lodash";
import { useLogin } from "@/app/context/AuthContext";
const { Panel } = Collapse;
interface Familia {
  id:string
  codigo: string;
  nome: string;
}

interface Subfamilia {
  id: number;
  codigo: string;
  familia_codigo: string;
  nome: string;
  user_id: string;
}
interface DecodedToken {
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    artigos?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
}
interface Iva{
  codigo:string,
  id:string,
  descricao:string,
  taxa:string
}
interface DecodedToken {
  empresa_id: any;
  plano: any;
  empresa: any;
  nome: string;
  id: string;
  permissions?: {
    artigos?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean; // Add this line
}
const { Option } = Select;

interface Article {
  id:string,
  iva:string,
  iva_type: 'montante' | 'jusante' | 'isento',
  id_empresa:string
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
  id_usuario: any;
  idfamilia: any;
  idarmazem: any;
  idsubfamilia: any;
  data_lote?: Date;
  descricao_lote?: string;
  foto?: any;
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
  nome: string;
  familyCode: string;
}

interface Armazem {
  id: number;
  codigo: string;
  descricao: string;}
const provinciasMoçambique = [
  "Maputo",
  "Gaza",
  "Inhambane",
  "Sofala",
  "Manica",
  "Tete",
  "Zambézia",
  "Nampula",
  "Niassa",
  "Cabo Delgado",
  "Cidade de Maputo",
];
interface Ivas{
codigo:string,
ano:string,
descricao:string  
}
export default function Artigos() {
  const { Title } = Typography;
  const [form] = Form.useForm();
  const [subfamilias, setsubfamilias] = useState<any[]>([]);
  const [editingsubfamilias, setEditingsubfamilias] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedsubfamilias, setSelectedsubfamilias] = useState<Article>();
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [familias, setFamilias] = useState<Familia[]>([]);
  const [isLotActive, setIsLotActive] = useState(false);
  const [isPhotoEnabled, setIsPhotoEnabled] = useState(false);
  const [isComposedType, setIsComposedType] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkService, setCheckServices] = useState(false)
  const { token: authToken, logout, isAuthenticated } = useLogin();
  const [articles, setArticles] = useState<Article[]>([]);
  const [composedArticles, setComposedArticles] = useState<ComposedArticle[]>(
    []
  );
  const [isBarcodeEnabled, setIsBarcodeEnabled] = useState(false);
  const [activeImage,setActiveImage] = useState(false);
  const [isBarcodeFornecedor, setIsBarcodeFornecedor] = useState(false);
  const [barcodes, setBarcodes] = useState<string[]>([]);
  const [fornecedorCodes, setFornecedorCodes] = useState<string[]>([]);
  const [measure, setMeasure] = useState<string | undefined>(undefined);
  const [families, setFamilies] = useState<Family[]>([]);
  const [subfamilies, setSubfamilies] = useState<Subfamily[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string | null>();
  const [Armazems, setArmazems] = useState<Armazem[]>([]);
  const [selected, setSelected] = useState<boolean>(false);
  const [nextCode, setNextCode] = useState<string>(""); // Estado para armazenar o próximo código
  const [codigoAtual, setCodigoAtual] = useState<string>("");
  const [fileList, setFileList] = useState<any[]>([]);
  const[logo, setLogo] = useState<string | null>(null);
  const [ivas, setIvas] = useState<Iva[]>([])
  const { language } = useLanguage();
  const { token } = theme.useToken();

  const backgroundColor = token.colorBgContainer;
console.log( "ivassss", ivas)
  const handleMenuClick = ({ key }:any) => {
    if (key === "printCurrent") {
      if(!selectedsubfamilias){
        message.warning("Selecione um item");
        return;
      }
      printFormData(selectedsubfamilias, printData, user,logo);
    } else if (key === "printAll") {
      console.log(subfamilias)
      printAllFormData(subfamilias,printData,user,logo); // Você pode criar ou chamar uma função para imprimir todos os itens
    }
  }; 

  // Estados para armazenar IDs das seleções
  const [idfamilia, setIdfamilia] = useState<number | null>(null);
  const [idarmazem, setIdarmazem] = useState<number | null>(null);
  const [idsubfamilia, setIdsubfamilia] = useState<number | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedIvasDesc, setSelectedIvasDesc] = useState<string | null>(null)
  const [logotipoUrl, setLogotipoUrl] = useState<string | null>(null);
  const URL_BASE=process.env.NEXT_PUBLIC_URL_BASE

  const [filteredData, setFilteredData] = useState(subfamilias);

  // Função para manipular a pesquisa
  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if(value){
    setFilteredData(
      subfamilias.filter(
        ({ codigo, descricao }) =>
          codigo.toLowerCase().includes(lowerCaseValue) ||
          descricao.toLowerCase().includes(lowerCaseValue)
      )
    );}else{
      setFilteredData([])
    }
  };
  const parseJSONSafely = (jsonString: string | null) => {
    try {
      return jsonString ? JSON.parse(jsonString) : null;
    } catch (error) {
      console.error("Erro ao fazer JSON.parse:", error);
      return null; // Retorna null em caso de erro
    }
  };
  // Buscar e decodificar o token do usuário
  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser = jwtDecode<DecodedToken>(token);
        if (decodedUser) {
          setUser(decodedUser.nome);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token do usuário:", error);
      }
    }
  }, []);

   useEffect(() => {
       if (!authToken) return; // Se não houver token, não faz nada
       
     
       try {
         const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
         console.log(decodedUser);
     
         const companyData = localStorage.getItem("companyData");
         const storedLogo = localStorage.getItem("logoImage");
     
         if (storedLogo) {
           setLogo(storedLogo);
           console.log(storedLogo);
         }
     
         if (decodedUser.isAdmin && companyData) {
           const companyDataJson = JSON.parse(companyData);
           setPermissionCreate(true);
           setPermissionEdit(true);
           setPermissionView(true);
           setUserId(null);
           setUser("admin");
           setLogo(companyDataJson.logotipoUrl);
           setCompanyId(companyDataJson.id);
           setPrintData(companyDataJson);
           return; // Impede modificações posteriores
         }
     
         if (decodedUser.permissions?.artigos) {
           const { create, edit, view } = decodedUser.permissions.artigos
     
           // Garante que true nunca seja alterado para false
           setPermissionCreate((prev) => prev || !!create);
           setPermissionEdit((prev) => prev || !!edit);
           setPermissionView((prev) => prev || !!view);
     
           setUser(decodedUser.nome);
           setUserId(decodedUser.id);
           setCompanyId(decodedUser.empresa_id);
           setPrintData(decodedUser.empresa);
         }
       } catch (error) {
         console.error("Erro ao decodificar o token:", error);
       }
     }, [authToken]); // Executa novamente se o token mudar
     
  const fetchArmazems = async () => {
    if (!companyId) return;
    try {
      const response = await fetch(`${URL_BASE}/armazens/${companyId}`, {
        // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (response.ok) {
        const data: Armazem[] = await response.json();
        console.log("Armazéns recebidos:", data);
        setArmazems(data);
      } else {
        throw new Error("Erro ao carregar os armazéns");
      }
    } catch (error: any) {
      console.error(error);
   
    }
  };
  console.log("ivas",companyId)

  const fetchIvas = async () => {
    console.log("ivas",companyId)
    try {
      const response = await fetch(`${URL_BASE}/ivas/user/${companyId}`, {
        // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (response.ok) {
        const data: Iva[] = await response.json();
        console.log("Ivas recebidos:", data);
        setIvas(data);
      } else {
        throw new Error("Erro ao carregar os Ivas");
      }
    } catch (error: any) {
      console.error(error);
   
    }
  };


  useEffect(() => {
    if (companyId) {
      fetchFamilies();
      fetchArmazems();
      fetchIvas();
    }
  }, [companyId]);

  const beforeUpload = (file: any) => {
    // Verificar se o tipo de arquivo é suportado (JPEG ou PNG)
    const isSupportedType =
      file.type === "image/jpeg" || file.type === "image/jpg" || file.type === "image/png";
  
    if (!isSupportedType) {
      message.error("Apenas arquivos JPEG e PNG são permitidos.");
      return Upload.LIST_IGNORE; // Bloqueia o upload do arquivo inválido
    }
  
    // Verificar se o tamanho do arquivo é menor ou igual a 1MB
    const isLt1M = file.size / 1024 / 1024 <= 1; // Converte o tamanho para MB e compara
    if (!isLt1M) {
      message.error("O arquivo deve ter no máximo 1MB.");
      return Upload.LIST_IGNORE; // Bloqueia o upload de arquivos maiores que 1MB
    }
  
    return true; // Permite o upload se todos os critérios forem atendidos
  };
  
  // Função para carregar os armazéns do backend com base no userId
  const loadArtigos = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/articlesbyuser/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao carregar os armazéns");
      const data = await response.json();
      console.log(data)
      const sortedData = data.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'
      setFilteredData(sortedData)
      // Atualizando os estados com os dados ordenados
      setsubfamilias(sortedData);

    } catch (error) {
      console.error("Erro ao carregar os armazéns:", error);
 
    } finally {
      setLoading(false);
    }
  };

  const uploadButton = (
    <div>
      <UploadOutlined />
      <div style={{ marginTop: 8 }}>Carregar</div>
    </div>
  );


  const loadFamilias = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await fetch(
        `${URL_BASE}/artigos/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }
      );
      if (!response.ok) throw new Error("Erro ao carregar as famílias");
      const data: Familia[] = await response.json();
      setFamilias(data);
      
    } catch (error) {
      console.error("Erro ao carregar as famílias:", error);
   
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (companyId) {
      loadFamilias();
     
     loadArtigos();
    }
  }, [companyId]);

  
// Submissão do formulário
const onFinish = async (values: any) => {
  setLoading(true);
console.log(userId)
  console.log("selectede",selectedIvasDesc)
  if (!companyId) {
    message.error("Erro de autenticação. Por favor, faça login novamente.");
    return;
  }

  setIsSubmitting(true);
  const newArticle: Article = {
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
    iva: ivaType === 'isento' ? '0' : (selectedIvasDesc || ''),
    iva_type: ivaType,
    id_usuario: userId || null, // Corrigido para usar o estado userId
    idfamilia: idfamilia || null,
    idarmazem: idarmazem|| null,
    idsubfamilia: idsubfamilia || null,
    data_lote: isLotActive ? values.data_lote : undefined,
    descricao_lote: isLotActive ? values.descricao_lote : undefined,
    foto: logotipoUrl || null,
    composedArticles: isComposedType ? composedArticles : undefined,
    barcodes: isBarcodeEnabled ? barcodes : undefined,
    fornecedorCodes: isBarcodeFornecedor ? fornecedorCodes : undefined,
    id_empresa: companyId,    
    id: ""
  };
  try {
    const response = await fetch(`${URL_BASE}/artigos`, {
      // Endpoint corrigido
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
      },
      body: JSON.stringify(newArticle),
    });
    if(response.status===400 && response.ok===false){
      const responseData = await response.json();
      message.error(`${responseData.error}`)
      return
      
    }
    if (response.ok) {
      const responseData = await response.json();
      message.success(
        `Artigo salvo com sucesso! Código: ${responseData.codigo}`
      );
      setLogotipoUrl(null);
      setFileList([]);
      form.resetFields();
      setComposedArticles([]);
      setBarcodes([]);
      setFornecedorCodes([]);
      // Resetar os IDs
      setIdfamilia(null);
      setIdarmazem(null);
      setIdsubfamilia(null);
      // Buscar o próximo código novamente
      const newDocument = {
        codigo: values.codigo,
    descricao: values.descricao,
    preco_venda: values.preco_venda,
    preco_compra: values.preco_compra,
    tipo_artigo: values.tipo_artigo,
       // ou qualquer outra informação relevante
       // Adicionar o ID gerado no backend
        // Adicione outros campos conforme necessário
      };

      setFilteredData((prevData: any) => [newDocument, ...prevData]);
    
    } else {
      const errorData = await response.json();
      console.error("Erro na resposta do servidor:", errorData);
      throw new Error(errorData.message || "Erro ao salvar o artigo.");
    }
  } catch (error: any) {
    console.log(error);
    console.error("Erro ao salvar o artigo:", error);
    message.error(`Erro ao salvar o artigo: ${error.message}`);
  } finally {
    setIsSubmitting(false);
    setLoading(false);
  }
};


const Update = async () => {
  setLoading(true);
  const values = form.getFieldsValue()
  console.log(values)
  if (!companyId) {
    message.error("Erro de autenticação. Por favor, faça login novamente.");
    return;
  }
 
  setIsSubmitting(true);
  const newArticle: Article = {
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
    id_usuario: userId, // Corrigido para usar o estado userId
    data_lote: isLotActive ? values.data_lote : undefined,
    descricao_lote: isLotActive ? values.descricao_lote : undefined,
    foto: isPhotoEnabled ? values.foto?.fileList[0]?.url || "" : "",
    composedArticles: isComposedType ? composedArticles : undefined,
    barcodes: isBarcodeEnabled ? barcodes : undefined,
    fornecedorCodes: isBarcodeFornecedor ? fornecedorCodes : undefined,
    id_empresa: companyId,
    id: "",
    idfamilia: 0,
    idarmazem: 0,
    idsubfamilia: 0,
    iva: ivaType === 'isento' ? '0' : (selectedIvasDesc || ''),
    iva_type: ivaType
  };
  try {
    const response = await fetch(`${URL_BASE}/artigos/${values.codigo}`, {
      // Endpoint corrigido
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
      },
      body: JSON.stringify(newArticle),
    });
    if(response.status===400 && response.ok===false){
      const responseData = await response.json();
      message.error(`${responseData.error}`)
      return
      
    }
    if (response.ok) {
      const responseData = await response.json();
      message.success(
        `Artigo atualizado com sucesso!`
      );
      form.resetFields();
      setComposedArticles([]);
      setBarcodes([]);
      setFornecedorCodes([]);
      // Resetar os IDs
      setIdfamilia(null);
      setIdarmazem(null);
      setIdsubfamilia(null);
      loadArtigos();
      // Buscar o próximo código novamente
    
    } else {
      const errorData = await response.json();
      console.error("Erro na resposta do servidor:", errorData);
      throw new Error(errorData.message || "Erro ao salvar o artigo.");
    }
  } catch (error: any) {
    console.log(error);
    console.error("Erro ao salvar o artigo:", error);
    message.error(`Erro ao salvar o artigo: ${error.message}`);
  } finally {
    setIsSubmitting(false);
    setLoading(false);
  }
};
  const codigo_subfamilias = selectedsubfamilias?.id || "";
  // Função para excluir o armazém
  const deletesubfamilias = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/artigos/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error("Erro ao excluir o armazém");
      message.success("Artigo excluído com sucesso!");
      loadArtigos();
    } catch (error) {
      console.error("Erro ao excluir o armazém:", error);
      message.error("Erro ao excluir o armazém.");
    } finally {
      setLoading(false);
    }
  };
  const checkCodigoExists = (codigo: string) => {
    return subfamilias.some((subfamilias) => subfamilias.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };
  const editsubfamilias = (record: any) => {
    setEditingsubfamilias(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

useEffect(() => {
  if (selectedArticle) {
    form.setFieldsValue(selectedArticle);
  }
}, [selectedArticle]);

// Manejo da seleção de armazém
const handleArmazemChange = (value: string) => {
  const selectedArmazem = Armazems.find((wh) => wh.codigo === value);
  if (selectedArmazem) {
    setIdarmazem(selectedArmazem.id);
  } else {
    setIdarmazem(null);
  }
};

const handleIvasChange = (value: string) => {
  
  const selectedIvas = ivas.find((wh) => wh.taxa === value);
  if (selectedIvas) {
    console.log(value)
    setSelectedIvasDesc(selectedIvas.taxa);
  } else {
    setIdarmazem(null);
  }
};

// Add these state variables at the top with other states
const [ivaType, setIvaType] = useState<'montante' | 'jusante' | 'isento'>('montante');
const [ivaDisabled, setIvaDisabled] = useState(false);

// Add this handler function
const handleIvaTypeChange = (value: 'montante' | 'jusante' | 'isento') => {
    setIvaType(value);
    if (value === 'isento') {
        setIvaDisabled(true);
        setSelectedIvasDesc('0');
        form.setFieldsValue({ iva: '0' });
    } else {
        setIvaDisabled(false);
    }
};


  // Manejo da seleção de família para buscar subfamílias correspondentes
  const handleFamilyChange = (value: string) => {
    setSelectedFamily(value);
    console.log(selectedFamily)
    const selectedFamilyObj = families.find(
      (family) => family.codigo === value
    );
    if (selectedFamilyObj) {
      setIdfamilia(selectedFamilyObj.id);
      fetchSubfamilies(value); // Chama fetchSubfamilies com o código da família
      console.log(selectedsubfamilias)
    //  form.setFieldsValue({ codigo_subfamilia: undefined }); // Limpa a subfamília selecionada
      setIdsubfamilia(null); // Reseta o ID da subfamília
    }
  };


  // Buscar famílias do backend
  const fetchFamilies = async () => {
    if (!companyId) return;
  
    try {
      const response = await fetch(`${URL_BASE}/familias/${companyId}`, {
        // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (response.ok) {
        const data: Family[] = await response.json();
        console.log("Famílias recebidas:", data);
        setFamilies(data);
      } else {
        throw new Error("Erro ao carregar as famílias");
      }
    } catch (error: any) {
      console.error(error);
 
    }
  };

    // Buscar subfamílias do backend com base no código da família selecionada
    const fetchSubfamilies = async (codigo_familia: string) => {
   
      if (!companyId) return;
  
      try {
        const response = await fetch(
          `${URL_BASE}/subfamilias/familia/${codigo_familia}`,
        
        );
        if (response.ok) {
          const data: Subfamily[] = await response.json();
          console.log("Subfamílias recebidas:", data);
          console.log("Subfamílias recebidas:", response);
          setSubfamilies(data);
        } else {
          if (response.status === 404) {
            setSubfamilies([]);
            message.warning("Nenhuma subfamília encontrada para esta família.");
          } else {
            throw new Error("Erro ao carregar as subfamílias");
          }
        }
      } catch (error: any) {
        console.error(error);
    
      }
    };

    const handleUploadLogotipo = ({ file, fileList }: { file: any; fileList: any[] }) => {
      setFileList(fileList);
    
      if (file.originFileObj) {
        setLoading(true);
    
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string; // Resultado como string Base64
          setLogotipoUrl(result); // Salva o Base64 completo no estado
          console.log(result); // Mostra o Base64 no console
          setLoading(false);
        };
    
        reader.onerror = () => {
          setLoading(false);
          message.error("Falha ao carregar o logotipo.");
        };
    
        reader.readAsDataURL(file.originFileObj); // Lê o arquivo como Data URL
      }
    };
    
  

   // Manejo das mudanças nos artigos compostos
   const handleComposedArticleChange = (
    index: number,
    field: keyof ComposedArticle,
    value: any
  ) => {
    const newComposedArticles = [...composedArticles];
    newComposedArticles[index] = {
      ...newComposedArticles[index],
      [field]: field === "quantity" ? Number(value) : value,
    };
    setComposedArticles(newComposedArticles);
  };

  const handleAddComposedArticle = () => {
    setComposedArticles([
      ...composedArticles,
      { code: "", description: "", quantity: 0 },
    ]);
  };

  const handleRemoveComposedArticle = (index: number) => {
    setComposedArticles(composedArticles.filter((_, i) => i !== index));
  };

  
  // Manejo da seleção de subfamília
  const handleSubfamilyChange = (value: string) => {
    console.log(value)
    const selectedSubfamily = subfamilies.find(
      (subfam) => subfam.nome === value
      
    );
    if (selectedSubfamily) {
      setIdsubfamilia(selectedSubfamily.id);
      console.log(selectedSubfamily)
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
  const handleBarcodeChange =
    (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const newBarcodes = [...barcodes];
      newBarcodes[index] = event.target.value;
      setBarcodes(newBarcodes);
    };
  const handleFornecedorChange =
    (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const newFornecedor = [...fornecedorCodes];
      newFornecedor[index] = event.target.value;
      setFornecedorCodes(newFornecedor);
    };
  const handleAddBarcode = () => {
    setBarcodes([...barcodes, ""]);
  };
  const handleAddFornecedor = () => {
    setFornecedorCodes([...fornecedorCodes, ""]);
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
  };

  const handlePhotoChange = (e: CheckboxChangeEvent) => {
    setIsPhotoEnabled(e.target.checked);
  };

  // First, add a state to track if service is selected
const [isServiceSelected, setIsServiceSelected] = useState(false);

// Update the handleArticleTypeChange function
const handleArticleTypeChange = (value: string) => {
  setIsComposedType(value === "composto");
  setIsServiceSelected(value === "servico"); // Add this line
  if(value === "servico") {
    // Reset stock values when service is selected
    form.setFieldsValue({
      estoque_minimo: 0,
      estoque_maximo: 0,
      estoque_reposicao: 0
    });
  }
};

  // Configurações para o componente Upload
  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isValidFileType =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!isValidFileType) {
        message.error("Apenas arquivos JPG/PNG são aceitos!");
      }
      const isSmallerThan2MB = file.size / 1024 / 1024 < 2;
      if (!isSmallerThan2MB) {
        message.error("A imagem deve ser menor que 2MB!");
      }
      return isValidFileType && isSmallerThan2MB ? false : Upload.LIST_IGNORE;
    },
    onRemove: () => {
      message.success("Arquivo removido!");
    },
    customRequest: ({ file, onSuccess, onError }: any) => {
      const rcFile = file as RcFile;
      setTimeout(() => {
        if (rcFile) {
          onSuccess({}, rcFile);
        } else {
          onError(new Error("Falha no upload"));
        }
      }, 1000);
    },
  };

  const dataPrinter={
    descricao:selectedArticle?.descricao,
    precoDevenda:selectedArticle?.preco_venda,
    precoDeCompra:selectedArticle?.preco_compra,
    familia:selectedArticle?.idfamilia,
    subfamilia:selectedArticle?.codigo_subfamilia
    }
    const dataPrinterComposed={
      composicaoDoArtigo:selectedArticle?.composedArticles
    }
    const stock ={
      stockMimimo:selectedArticle?.estoque_minimo,
      stockMaximo:selectedArticle?.estoque_minimo,
      reposicaoStock:selectedArticle?.estoque_reposicao
    }
    const info={
      dataLote:selectedArticle?.data_lote,
      descLote:selectedArticle?.descricao_lote,
      codigoDebarra:selectedArticle?.barcodes,
      codeFornecedor:selectedArticle?.fornecedorCodes,
      armazem:selectedArticle?.codigo_armazem
    }
    
    const menu = (
      <Menu onClick={handleMenuClick}>
        <Menu.Item key="printCurrent">
          Imprimir Item Atual
        </Menu.Item>
        <Menu.Item key="printAll">
          Imprimir Tudo
        </Menu.Item>
      </Menu>
    );

    const [permissionCreate, setPermissionCreate] = useState(false);
    const [permissionEdit, setPermissionEdit] = useState(false);
    const [permissionView, setPermissionView] = useState(false);
    
    useEffect(() => {
       if (!authToken) return; // Se não houver token, não faz nada
       
     
       try {
         const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
         console.log(decodedUser);
     
         const companyData = localStorage.getItem("companyData");
         const storedLogo = localStorage.getItem("logoImage");
     
         if (storedLogo) {
           setLogo(storedLogo);
           console.log(storedLogo);
         }
     
         if (decodedUser.isAdmin && companyData) {
           const companyDataJson = JSON.parse(companyData);
           setPermissionCreate(true);
           setPermissionEdit(true);
           setPermissionView(true);
           setUserId(null);
           setUser("admin");
           setLogo(companyDataJson.logotipoUrl);
           setCompanyId(companyDataJson.id);
           setPrintData(companyDataJson);
           return; // Impede modificações posteriores
         }
     
         if (decodedUser.permissions?.artigos) {
           const { create, edit, view } = decodedUser.permissions.artigos;
     
           // Garante que true nunca seja alterado para false
           setPermissionCreate((prev) => prev || !!create);
           setPermissionEdit((prev) => prev || !!edit);
           setPermissionView((prev) => prev || !!view);
     
           setUser(decodedUser.nome);
           setUserId(decodedUser.id);
           setCompanyId(decodedUser.empresa_id);
           setPrintData(decodedUser.empresa);
         }
       } catch (error) {
         console.error("Erro ao decodificar o token:", error);
       }
     }, [authToken]); // Executa novamente se o token mudar
    
    // Lógica de habilitar/desabilitar
    let disableNew = true;
    let disableSave = true;
    let disableUpdate = true;
    let disableCancel = true;
    let disablePrint = true;
    
    if (permissionCreate) {
      disableNew = false;
      disableSave = false;
      disableCancel = false;
      disablePrint = false;
    }
    if (permissionEdit) {
      disableUpdate = false;
      disablePrint = false;
    }
    if (permissionView) {
      disablePrint = false;
    }
    
  return (
    <ErpLayout>
    <div className="flex justify-center items-center ">
      <GlobalForm style={{backgroundColor:token?.colorBgContainer}}>
        <div className="w-full bg-gray-50 rounded-lg md:p-5" style={{backgroundColor:token?.colorBgContainer}}>
          <Space direction="vertical" size="large" className="w-full">
            <GlobalForm>
            <Spin spinning={loading} tip={language === "pt" ? "Carregando " : "Loading "}>
              <Form
                form={form}
                name="subfamilias_form"
                layout="vertical"
                onFinish={onFinish}
                className="flex flex-col gap-5"
                  onValuesChange={() => {
                    const values = form.getFieldsValue();
                  if(values.codigo){
                        const exist = subfamilies.some((sub) => sub.codigo === values.codigo);
                       // setShowUpdateButton(exist);
                    }
                  }}
              >
                 
 
                <div className=" md:p-5">
                  <div className="w-full flex md:justify-start md:gap-5 gap-2 justify-center">

                   
                    <Form.Item>
                      <Button
                        type="primary"
                        icon={<FilePdfFilled />}
                           style={{
                               borderRadius: "6px",
                              backgroundColor: token?.colorPrimary,
                               borderColor: token?.colorPrimary,
                           }}
                        onClick={() => {
                          form.resetFields();
                          setEditingsubfamilias(null);
                          setShowUpdateButton(false);
                          setSelectedArticle(null)
                          setSelectedFamily(null)
                          setActiveImage(false)
                          setLogotipoUrl(null)
                           // setSelectedsubfamilias(null)
                        }}
                        disabled={disableNew}
                      >
                        <div className=" hidden md:block">
                        {language === "pt" ? "Novo" : "New"}
                        </div>
                      </Button>
                    </Form.Item>

                    {!showUpdateButton ? (
                      <Form.Item>
                        <Button
                          type="primary"
                          icon={<SaveOutlined />}
                          loading={loading}
                          htmlType="submit"
                          style={{
                              borderRadius: "6px",
                             backgroundColor: token?.colorPrimary,
                              borderColor: token?.colorPrimary,
                          }}
                          disabled={disableSave}
                        >
                          <div className=" hidden md:block">
                              {language === "pt" ? "Guardar" : "Save"}
                          </div>
                         
                        </Button>
                      </Form.Item>
                    ) : (
                      <Form.Item>
                        <Button
                          type="primary"
                          icon={<EditOutlined />}
                          onClick={Update}
                          loading={loading}
                          style={{
                              borderRadius: "6px",
                              backgroundColor: token?.colorPrimary,
                               borderColor: token?.colorPrimary,
                          }}
                          disabled={disableUpdate}
                        >
                        <div className=" hidden md:block">
                         {language === "pt" ? "Actualizar" : "Update"}
                          </div>
                        </Button>
                      </Form.Item>
                    )}

                    <Form.Item>
                      <Button
                        type="primary"
                        danger
                        icon={<CloseOutlined />}
                        loading={loading}
                        onClick={() => deletesubfamilias(codigo_subfamilias)}
                         style={{
                             borderRadius: "6px",
                              backgroundColor: token?.colorPrimary,
                              borderColor: token?.colorPrimary,
                         }}
                         disabled={disableCancel}
                      >
                        <div className=" hidden md:block">
                           {language === "pt" ? "Anular" : "Cancel"}
                          </div>
                      </Button>
                    </Form.Item>
                    <Form.Item>
<Dropdown overlay={menu} trigger={["click"]}>
  <Button
    type="primary"
     style={{
          borderRadius: "6px",
           backgroundColor: token?.colorPrimary,
            borderColor: token?.colorPrimary,
       }}
       disabled={disablePrint}
  >
    <PrinterOutlined /> <div className=" hidden md:block">
                         {language === "pt" ? "Imprimir" : "Print"}
                          </div> <DownOutlined />
  </Button>
</Dropdown>
</Form.Item>
</div>
                  </div>
               

             
            <Space direction="vertical" size="large" className="w-full">
            

             
            <div className="grid md:grid-cols-4 grid-cols-2 gap-3">
          <Form.Item label={language === "pt" ? "Código" : "Code"} name="codigo"   rules={[
              { required: true, message: language === "pt" ? "Por favor, insira o codigo!" : "Please enter the code!" },
            ]} style={{width:'100%'}}>
            <Input
              placeholder={language === "pt" ? "Código" : "Code"}
              maxLength={9}
              style={{ borderRadius: "6px" ,width:'100%'}}
             
            />
          </Form.Item>

          <Form.Item
            label={language === "pt" ? "Descrição" : "Description"}
            name="descricao"
            rules={[
              { required: true, message: language === "pt" ? "Por favor, insira a descrição!" : "Please enter the description!" },
            ]}
            style={{width:'100%'}}
          >
            <Input
             placeholder={language === "pt" ? "Digite a descrição" : "Enter the description"}
              style={{ borderRadius: "6px" }}
              width={'100%'}
            />
          </Form.Item>

          <Form.Item label={language === "pt" ? "Preço/venda" : "Sale Price"} name="preco_venda" style={{width:'100%'}}>
            <InputNumber
              min={0}
              step={0.01}
              style={{ width: "100%", borderRadius: "6px" }}
              placeholder="0.00"
              
            />
          </Form.Item>

          <Form.Item label={language === "pt" ? "Preço/compra" : "Purchase Price"} name="preco_compra" style={{width:'100%'}}>
            <InputNumber
              min={0}
              step={0.01}
              style={{ width: "100%", borderRadius: "6px" }}
              placeholder="0.00"
            />
          </Form.Item>
        </div>

        <div className="grid md:grid-cols-5 grid-cols-2 gap-3">
          <Form.Item
            label={language === "pt" ? "Tipo/artigo" : "Article Type"}
            name="tipo_artigo"
            required
           
            style={{width:'100%'}}
          >
            <Select
                 placeholder={language === "pt" ? "Selecione o tipo/artigo" : "Select Article Type"}
              onChange={handleArticleTypeChange}
              style={{ borderRadius: "6px" }}

            >
              <Option value="simples">{language === "pt" ? "Simples" : "Simple"}</Option>
              <Option value="composto">{language === "pt" ? "Composto" : "Composed"}</Option>
              <Option value="servico">{language === "pt" ? "Serviço" : "Service"}</Option>
              <Option value="despesa">{language === "pt" ? "Despesa" : "Expense"}</Option>
            </Select>
          </Form.Item>
<Form.Item label={language === "pt" ? "Armazém" : "Warehouse"} name="codigo_armazem" style={{width:'100%'}}>
            <Select
                  placeholder={language === "pt" ? "Selecione o armazém" : "Select the warehouse"}
              onChange={handleArmazemChange}
              style={{ borderRadius: "6px" }}
              disabled={checkService}
              showSearch
             filterOption={(input:any, option:any) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
            >
              {Armazems.map((Armazem) => (
                <Option key={Armazem.codigo} value={Armazem.codigo} label={Armazem.descricao}>
                  {Armazem.descricao}
                </Option>
              ))}
            </Select>
          </Form.Item>
         

          <Form.Item label={language === "pt" ? "Medida" : "Measure"} name="medida" style={{width:'100%'}}>
            <Select
                 placeholder={language === "pt" ? "Selecione a medida" : "Select a measure"}
              onChange={setMeasure}
              style={{ borderRadius: "6px" }}

            >
              <Option value="unidade">{language === "pt" ? "Unidade" : "Unit"}</Option>
              <Option value="kilo">{language === "pt" ? "Kilo" : "Kilo"}</Option>
              <Option value="pacote">{language === "pt" ? "Pacote" : "Package"}</Option>
              <Option value="litro">{language === "pt" ? "Litro" : "Liter"}</Option>
              <Option value="hora">{language === "pt" ? "Hora" : "Hour"}</Option>
            </Select>
          </Form.Item>

          <Form.Item label={language === "pt" ? "Família" : "Family"} name="codigo_familia" style={{width:'100%'}}>
            <Select
               placeholder={language === "pt" ? "Selecione a família" : "Select a family"}
              onChange={handleFamilyChange}
              style={{ borderRadius: "6px" }}
              showSearch
             filterOption={(input:any, option:any) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
        }
              
            >
              {families.map((family) => (
                <Option key={family.id} value={family.codigo} label={family.familia}>
                  {family.familia}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label={language==="pt" ? "Subfamília" : "Subfamily"} name="codigo_subfamilia" style={{width:'100%'}}>
            <Select
               placeholder={language==="pt" ? "Selecione a subfamília" : "Select a subfamily"}
              disabled={!selectedFamily}
              onChange={handleSubfamilyChange}
              style={{ borderRadius: "6px" }}
              showSearch  
           filterOption={(input:any, option:any) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
        }
            >
              {subfamilies.map((subfamily) => (
                <Option key={subfamily.id} value={subfamily.nome} label={subfamily.nome}>
                  {subfamily.nome}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>
        {isComposedType && (
          <>
            {composedArticles.map((article, index) => (
              <div
                key={index}
                className="flex justify-between items-center w-full gap-3"
              >
                <div className="w-[98%] grid grid-cols-3 gap-3">
                  <div>
                    <Form.Item label={language === "pt" ? "Código" : "Code"} style={{ marginBottom: 0 }}>
                      <AutoComplete
                        options={articles.map((a) => ({
                          value: a.codigo,
                          label: a.descricao,
                          name: a.descricao
                        }))}
                         placeholder={language === "pt" ? "Digite o código" : "Enter the code"}
                        value={article.code}
                        onChange={(code) =>
                          handleComposedArticleChange(index, "code", code)
                        }
                        style={{ borderRadius: "6px" }}
                      />
                    </Form.Item>
                  </div>
                  <div>
                    <Form.Item name={article.description}  label={language === "pt" ? "Descrição" : "Description"} style={{ marginBottom: 0 }}>
                      <Input
                        value={article.description}
                       
                        onChange={(description) =>
                          handleComposedArticleChange(index, "description", description)
                        }
                        style={{ borderRadius: "6px" }}
                      />
                    </Form.Item>
                  </div>
                  <div>
                    <Form.Item label={language === "pt" ? "Quantidade" : "Quantity"} style={{ marginBottom: 0 }}>
                      <InputNumber
                        min={0}
                        value={article.quantity}
                        onChange={(value) =>
                          handleComposedArticleChange(
                            index,
                            "quantity",
                            value
                          )
                        }
                        style={{ width: "100%", borderRadius: "6px" }}
                      />
                    </Form.Item>
                  </div>
                </div>
                <Button
                  icon={<DeleteOutlined />}
                  onClick={() => handleRemoveComposedArticle(index)}
                />
              </div>
            ))}
            <Button
              type="dashed"
              onClick={handleAddComposedArticle}
                 style={{
                                          width: "100%",
                                          marginBottom: "16px",
                                          borderRadius: "6px",
                                          marginTop: "10px",
                                            borderColor: token?.colorBorder,
                                      }}
            >
                {language === "pt" ? "Adicionar Artigo Composto" : "Add Composed Article"}
            </Button>
          </>
        )}

<div className=" grid grid-cols-5 gap-3">
       
            <Form.Item label={language === "pt" ? "Estoque mínimo" : "Minimum Stock"} name="estoque_minimo">
              <InputNumber
                min={0}
                style={{ width: "100%", borderRadius: "6px" }}
                placeholder="0"
                  disabled={isServiceSelected} // Add this line
                 
              />
            </Form.Item>
        
            <Form.Item label={language === "pt" ? "Estoque máximo" : "Maximum Stock"} name="estoque_maximo">
              <InputNumber
                min={0}
                style={{ width: "100%", borderRadius: "6px" }}
                placeholder="0"
                  disabled={isServiceSelected} // Add this line
              />
            </Form.Item>
       
            <Form.Item label={language === "pt" ? "Estoque reposição" : "Reorder Stock"} name="estoque_reposicao">
              <InputNumber
                min={0}
                style={{ width: "100%", borderRadius: "6px" }}
                placeholder="0"
                  disabled={isServiceSelected} // Add this line
              />
            </Form.Item>
       

<Form.Item shouldUpdate={(prev, cur) => prev.tipo_artigo !== cur.tipo_artigo}>
  {({ getFieldValue }) => {
    const tipoArtigo = getFieldValue("tipo_artigo");
    const isRequired = tipoArtigo === "simples" || tipoArtigo === "composto";
    return (
      <Form.Item
        label={
          <>
            Tipo de IVA {isRequired && <span style={{ color: "red" }}>*</span>}
          </>
        }
        name="iva_type"
        style={{ width: "100%" }}
        rules={[
          {
            required: isRequired,
            message: "Tipo de IVA é obrigatório para artigos simples e compostos.",
          },
        ]}
      >
        <Select
          placeholder="Selecione o tipo de IVA"
          onChange={handleIvaTypeChange}
          style={{ borderRadius: "6px" }}
          defaultValue="montante"
        >
          <Option value="montante">Preço base</Option>
          <Option value="jusante">Preço com IVA</Option>
          <Option value="isento">Isento</Option>
        </Select>
      </Form.Item>
    );
  }}
</Form.Item>

          <Form.Item label="IVA" name="iva" style={{width:'100%'}}>
            <Select
                 placeholder="IVA"
              onChange={handleIvasChange}
              style={{ borderRadius: "6px" }}
              disabled={ivaDisabled}
              showSearch   
             filterOption={(input:any, option:any) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
        }
            >
            {ivas.length > 0 ? ivas.map((item) => (   
                <Option key={item.id} value={item.taxa} label={item.descricao}>
                    {`${item.taxa}% - ${ivaType === 'montante' ? 'Montante' : 'Jusante'}`}
                </Option>
              )) : null}
            </Select>
          </Form.Item>
        </div>
        <div className="flex flex-wrap gap-4 mb-4">
          <Form.Item name="activateLot" valuePropName="checked">
            <Checkbox onChange={handleLotChange} >{language === "pt" ? "Ativar lote" : "Activate lot"}</Checkbox>
          </Form.Item>
          <Form.Item name="cancelArticle" valuePropName="checked">
            <Checkbox>{language === "pt" ? "Anular artigo" : "Cancel article"}</Checkbox>
          </Form.Item>
          <Form.Item name="enablePhoto" valuePropName="checked">
            <Checkbox onChange={handlePhotoChange} >
                 {language === "pt" ? "Incluir foto do artigo" : "Include article photo"}
            </Checkbox>
          </Form.Item>
          <Form.Item>
            <Checkbox onChange={handleBarcodeToggle}>
               {language === "pt" ? "Ativar códigos de barras" : "Enable barcodes"}
            </Checkbox>
          </Form.Item>
           <Form.Item>
            <Checkbox onChange={handleFornecedorToggle}>
                 {language === "pt" ? "Código do Fornecedor" : "Supplier code"}
            </Checkbox>
          </Form.Item>
        </div>

        {(isPhotoEnabled || activeImage) && (
          <Form.Item label={language === "pt" ? "Foto do artigo" : "Article Photo"} name="foto">
             <Upload
                listType="picture-card"
                fileList={fileList}
                showUploadList={false}
                beforeUpload={beforeUpload}
                onChange={handleUploadLogotipo}
              >
                {loading ? (
                  <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
                ) : logotipoUrl ? (
                  <Avatar src={logotipoUrl} shape="square" size={64} />
                ) : (
                  uploadButton
                )}
              </Upload>
          </Form.Item>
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
                   placeholder={language === "pt" ? "Código de barra" : "Barcode"}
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
             {language === "pt" ? "Adicionar Código de Barras" : "Add Barcode"}
        </Button>
      </>
    )}
    {isLotActive && (
          <div
            className="grid grid-cols-2 gap-5"
            style={{
              padding: "16px",
              borderRadius: "6px",
               background: token?.colorBgContainer,
            }}
          >
            <Form.Item label={language === "pt" ? "Data do lote" : "Lot date"} name="data_lote">
              <DatePicker
                style={{ width: "100%", borderRadius: "6px" }}
                  placeholder={language === "pt" ? "Selecione a data do lote" : "Select lot date"}
              />
            </Form.Item>

            <Form.Item label={language === "pt" ? "Descrição do lote" : "Lot description"}  name="descricao_lote">
              <Input
                 placeholder={language === "pt" ? "Digite a descrição do lote" : "Enter lot description"}
                style={{ borderRadius: "6px" }}
              />
            </Form.Item>
          </div>
        )}
{isBarcodeFornecedor && (
          <>
            <div className="grid grid-cols-5 gap-5 mb-5">
              {fornecedorCodes.map((code, index) => (
                <div key={index} className="flex">
                  <Form.Item style={{ flex: 1, margin: 0 }}>
                    <Input
                      value={code}
                      onChange={handleFornecedorChange(index)}
                       placeholder={language === "pt" ? "Código do fornecedor" : "Supplier code"}
                      maxLength={6}
                      style={{ width: 160 }}
                    />
                  </Form.Item>
                  <Button
                    type="link"
                    onClick={() => handleRemoveFornecedor(index)}
                  >
                    <DeleteOutlined />
                  </Button>
                </div>
              ))}
            </div>

            <Button
              type="dashed"
              onClick={handleAddFornecedor}
              style={{ width: "100%", marginBottom: "16px" }}
            >
                {language === "pt" ? "Adicionar Código do Fornecedor" : "Add Supplier code"}
            </Button>
          </>
        )}
            </Space>
                    
              </Form>
              </Spin> 
            </GlobalForm>
          </Space>

          <div></div>
        </div>
        <div className="bg-slate-50 rounded-lg p-5">
        <div className=" md:block hidden">
    <Space direction="vertical" size="large" className="w-full">
      {/* Campo de pesquisa */}
      <Input.Search
         placeholder={language === "pt" ? "Pesquise por código ou descrição" : "Search by code or description"}
        allowClear
          enterButton={language === "pt" ? "Pesquisar" : "Search"}
        size="large"
        onSearch={handleSearch}
        onChange={(e) => handleSearch(e.target.value)}
      />

      {/* Tabela */}
      
      {loading ? (
        <Spin tip={language === "pt" ? "Carregando artigos..." : "Loading articles..."} />
        ) : (
        <Table
          columns={[
            {
              title: language === "pt" ? 'Código' : 'Code',
              dataIndex: 'codigo',
              key: 'codigo',
            },
            {
              title: language === "pt" ? 'Descrição' : 'Description',
              dataIndex: 'descricao',
              key: 'descricao',
                 render: (text) => (text && text.length > 20 ? `${text.substring(0, 20)}...` : text),
            },
          ]}
           dataSource={filteredData}
          rowKey="id"
          pagination={{
            pageSize: 5,
            showSizeChanger: false,
            showQuickJumper: true,
          }}
          onRow={(record) => ({
            onClick: () => {
                setSelectedsubfamilias(record);
                console.log(record)
              setShowUpdateButton(true);
                setSelectedArticle(record)
                if(selectedArticle?.foto){
                 setActiveImage(true)
                 console.log(activeImage) 
                 setLogotipoUrl(selectedArticle?.foto)
                }else{
                  setActiveImage(false)
                  setLogotipoUrl('')
                }
            },
          })}
        />
      )}

      {/* Colapso à direita */}
      <Collapse
        defaultActiveKey={['1']}
        style={{ position: 'absolute', top: '10px', right: '10px', width: '200px' }}
      >
       
      </Collapse>
    </Space>
    </div>
  </div>
      </GlobalForm>
    </div>
  </ErpLayout>
  );
}