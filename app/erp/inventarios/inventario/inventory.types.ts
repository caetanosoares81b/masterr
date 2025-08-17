// inventory.types.ts
export interface InventoryItem {
    movimentacoes: any;
    id: string;
    codigo: string;
    descricao: string;
    preco_venda: number;
    preco_compra: number;
    tipo_artigo: string;
    codigo_armazem: string;
    medida: string;
    codigo_familia: string;
    codigo_subfamilia: string;
    estoque_reposicao: number;
    estoque_minimo: number;
    estoque_maximo: number;
    id_usuario: string;
    id_empresa: string;
    data_lote: string;
    descricao_lote: string;
    foto: string;
    created_at: string;
    updated_at: string;
    status: boolean | number | null;
  }
  
  export interface DecodedToken {
    isAdmin: boolean;
    empresa_id: any;
    plano: any;
    empresa: any;
    id: string;
  }