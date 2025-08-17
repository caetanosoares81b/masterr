// components/types.ts

import Recebimentos from "../page";

export interface Fornecedor {
  nome: string;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}
export interface Pagamentos {
  valor:string
  pagamentoId: number; // ID do pagamento
  metodoPagamento: string; // Método de pagamento (e.g., "dinheiro")
  valorPagamento: string; // Valor pago (formato string para manter a precisão)
  dataPagamento: string; // Data do pagamento (ISO 8601)
}
export interface Recebimentos{
  id: any;
  numero: any;
  vendas_id:number;
valorRecebido:string;
data:string;
metodoPagamento:string;
}
export interface Fatura {
  valor: number;
  compraId: any;
  emission_date: any;
  ivaTotal: number;
  document_number: any;
  document_type: any;
  client_code: any;
  client_name: any;
  documentType: string;
  supplierName: any;
  supplierCode: any;
  Iva:number,
  cliente: any;
  items: any;
  d: string;
  artigos: any;
  armazemOrigem: string;
  valorPago: number;
  pagamentos: Pagamentos[];
  recebidos:Recebimentos[];
  emissionDate: string;
  documentNumber:string,
  desconto: number;
  id: number;
  codigoFornecedor: string;
  fornecedor: {
    nome: string;
  };
  usuario: Usuario;
  dataEmissao: string; // Formato de data em ISO string
  dataVencimento: string; // Formato de data em ISO string
  tipoDocumento: 'Recibo' | 'V';
  nrDocumento: string;
  total: number;
  pendente: number;
  statusPagamento: 'TOTAL' | 'PARCIAL' | 'PENDENTE';
  cf?: string; // Opcional, se necessário
  moeda?: string; // Adicionando a propriedade 'moeda' como opcional
  documento?: string; // Opcional, se necessário




  
  
}

export interface FaturaItem {
  iva: number;
  valor: any;
  descont: number;
  unit: any;
  descricao: any;
  total: any;
  discount: string;
  purchaseValue: any;
  quantity: number;
  artigoCode: string;
  description: string;
  id: number;
  faturaId: number;
  codigo: string;
  artigo: string;
  valorTotal: number;
  desconto: number;
  quantidade: number;


}
