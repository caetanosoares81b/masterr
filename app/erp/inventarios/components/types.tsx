export interface Artigo {
  key: string; // Agora obrigatório
  codigo: string;
  descricao: string;
  preco_venda: number;
  preco_compra: number;
  tipo_artigo: string; // Obrigatório
  codigo_armazem: string;
  medida: string;
  codigo_familia: string; // Obrigatório
  codigo_subfamilia: string; // Obrigatório
  estoque_minimo: number;
  estoque_maximo: number;
  estoque_reposicao: number;
  idfamilia: number;
  idarmazem: number;
  idsubfamilia: number;
  data_lote?: string;
  descricao_lote?: string;
  foto?: string | null;
}


// Interface para Draft com artigos sem a propriedade 'key'
export interface Draft {
  key_unique: string;
  documentType: string;
  introducaoType: string;
  artigos: Omit<Artigo, "key">[]; // Removido 'key' para compatibilidade com o backend
  numeroDocumento: string;
  serie?: string | null;
  descricao?: string | null;
  armazemOrigem?: string | null;
  armazemDestino?: string | null;
  dataCriacao: string;
  userId: number;
}

// Interface para o token decodificado
export interface DecodedToken {
  id: number;
  // Outros campos conforme necessário
}

// Interface para detalhes do armazém
export interface DetalhesArmazem {
  provincia: any;
  distritoCidade: any;
  bairro: any;
  numero: any;
  id:string,
  descricao: string;
  codigo:string
  // Outros campos conforme necessário
}
export interface Item {
  id?: number;
  code:  string;
  descricao: string;
  warehouse: string;
  batch: string;
  unitPrice: 5000,
  medida: 'pacote',
   iva: 0
  description: string;
  warehouseId: number;
  lot?: string;
  quantity: number;
  purchaseValue: number;
  unit: string;
  compraId: number;
  artigoCode: string; 
  artigoId:string; 
  discount:string,
  total:string   // Alterado de 'artigoId' para 'artigoCode' e de 'number' para 'string'
}
export interface CompraList {
  empresa_id:string;
  purchaseValue: any;
  user_id: number; // Alterado de 'string' para 'number'
  id?: string;
  documentType: string;
  documentNumber?: number;
  seriesId: number;
  emissionDate: string; // Formato: YYYY-MM-DD
  supplierCode: string;
  supplierName?: string;
  address?: string; // Endereço da compra
  nuit?: string;
  loadLocationId: number;
  unloadLocationId: number;
  currency: string;
  externalDocNumber: string;
  total: number;
  createdAt?: Date;
  items: Item[]; // Itens associados à compra

}

// Interface para Série
export interface Serie {
  ano: string;
  // Outros campos conforme necessário
}

// Interface para os dados necessários para a impressão
export interface PrintData {
  documentType: string;
  numeroDocumento: string;
  serie: string;
  descricao: string;
  armazemOrigem?: string | null;
  armazemDestino?: string | null;
  dataEmissao: string;
  artigos: Artigo[];
}

// Interface para as propriedades do componente de pré-visualização de impressão
export interface PrintPreviewProps {
  data: PrintData;
  onClose: () => void;
  armazens: string[];
}
