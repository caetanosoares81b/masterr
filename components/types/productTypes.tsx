// src/types.ts

import { Invoice } from "./invoiceTypes";


export interface Product {
  id: number;
  produto: string;
  descricao: string;
  categoria: string;
  quantidade: number;
  unidade: string;
  localizacao: string;
  precoCusto: number;
  precoVenda: number;
  dataEntrada: string;
}

  // customerTypes.ts
export interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
  }
  // types.ts ou outro arquivo de tipos
  export interface InvoiceItem {
    descricao: string;
    key: number;
    quantity: number;
    price: number;
    discount: number;
    total: number;
  }
  


interface InvoicePreviewProps {
  visible: boolean;
  onClose: () => void;
  invoice: Invoice; // Use o tipo atualizado
  items: InvoiceItem[];
}
