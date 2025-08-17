// types/index.ts

export type DocumentType =
  | "Proforma"
  | "Factura"
  | "VD"
  | "Factura/VD"
  | "Guia de Marcha"
  | "Nota de Credito"
  | "Nota de Debito"
  | "Encomenda";

export interface Client {
  cidade: any;
  forma_pagamento: string | undefined;
  tipo_pagamento: string | undefined;
  id:string
  numero: any;
  bairro: any;
  distrito: any;
  provincia: any;
  nome: string;
  codigo: string;
  code: string;
  name: string;
  address: string;
  nuit: string;
  email:string
  
}

export interface Article {
  id: any;
  iva_type: "jusante" | "incluido";
  tipo_artigo: any;
  preco_Compra(preco_Compra: any): unknown;
  iva: number;
  descricao_lote: string;
  codigo: string;
  codigo_armazem: string;
  descricao: any;
  preco_venda(preco_venda: any): any;
  preco_compra(preco_compra: any): any;
  medida: any;
  code: string;
  name: string;
  price: number;
}

export interface PaymentCondition {
  type: string;
  form: string;
}

export interface Item {
  article_id: any;
  qty: any;
  preco_venda: any;
  unit_price: any;
  itemPurchaseValue: any;
  itemWarehouseId: any;
  itemId: any;
  descricao: any;
  medida: any;
  code: string;
  description: string;
  warehouse: string;
  batch?: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  discount: number;
  iva: number;
  tipo_artigo: string;
  iva_type: "jusante" | "incluido";
}

export interface Summary {
  merchandise: number;
  iva: number;
  discount: number;
  total: number;
}
