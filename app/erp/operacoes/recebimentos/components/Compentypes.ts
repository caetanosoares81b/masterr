import { Artigo } from "@/app/types";
import dayjs from "dayjs";

export interface Pagamento {
  pagamentoId: number; // ID do pagamento
  metodoPagamento: string; // Método de pagamento (e.g., "dinheiro")
  valorPagamento: string; // Valor pago (formato string para manter a precisão)
  dataPagamento: string; // Data do pagamento (ISO 8601)
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}


export interface Fatura {
  fornecedor: {
    nome: string;
  };
  nuit: string;
  address: string;
  emissionDate: Date;
  nrDocumento: string;
  artigos: Artigo[];
  Iva: any;
  currency?: string;
  unloadLocationId?: string;
  loadLocationId?: string;
  supplierName?: string;
  items?: any;
  d?: string;
  armazemOrigem: string;
  valorPago: number;
  pagamentos: Pagamento;
  documentNumber: string;
  desconto: number;
  id: number;
  codigoFornecedor: string;
  usuario: Usuario;
  dataEmissao: string; // Formato de data em ISO string
  dataVencimento: string; // Formato de data em ISO string
  tipoDocumento: 'Recibo' | 'V'; // Tipo de documento
  total: number;
  pendente: number;
  statusPagamento: 'TOTAL' | 'PARCIAL' | 'PENDENTE';
  cf?: string; // Opcional, se necessário
  moeda?: string; // Adicionando a propriedade 'moeda' como opcional
  documento?: string; // Opcional, se necessário
}


// Interface para itens de venda
export interface SaleItem {
  id: number; // Identificador único do item
  sale_id: number; // ID da venda à qual o item pertence
  code: string; // Código do artigo
  descricao: string; // Descrição do artigo
  warehouse_id: number; // Identificador do armazém
  batch: string; // Lote do artigo
  quantity: number; // Quantidade do artigo
  unit_price: string; // Preço unitário (string para precisão)
  medida: string; // Unidade de medida
  discount: string; // Valor do desconto (string para precisão)
  iva: string; // Valor do IVA (string para precisão)
  created_at: string; // Data de criação (formato ISO 8601)
  updated_at: string | null; // Data de atualização, pode ser nula
}

// Interface para vendas
export interface Sale {
  id: number; // Identificador único da venda
  user_id: number; // ID do usuário relacionado à venda
  document_number: string; // Número do documento
  document_type: string; // Tipo do documento (e.g., "Factura"), pode ser vazio
  series_id: number; // Identificador da série
  client_code: string; // Código do cliente
  payment_condition: string; // Condição de pagamento (e.g., "30 dias - Transferência")
  loading_location: string; // Local de carregamento
  unloading_location: string; // Local de descarregamento
  emission_date: string; // Data de emissão (formato ISO 8601)
  created_at: string; // Data de criação (formato ISO 8601)
  updated_at: string | null; // Data de atualização, pode ser nula
  series: string; // Série, pode ser vazio
  items: SaleItem[]; // Lista de itens da venda
}

// Interface para dados de vendas
export interface SalesData {
  sales: Sale[]; // Lista de vendas
  items: SaleItem[]; // Lista de itens relacionados às vendas
}

// Interface para itens de fatura
export interface FaturaItem {
  id: number;
  faturaId: number;
  codigo: string;
  artigo: string;
  valorTotal: number;
  desconto: number;
  quantidade: number;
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

// Interface para propriedades do componente de pré-visualização de impressão
export interface PrintPreviewProps {
  data: Fatura | null; // Permitir que data seja Fatura ou null
  itemFatura: FaturaItem; // Dados do item da fatura
  onClose: () => void; // Função para fechar o modal
  armazens: string[]; // Lista de armazéns disponíveis
}
