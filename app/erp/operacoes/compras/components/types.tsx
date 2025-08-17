

export interface Artigo {
    key: string;
    codigo: string;
    descricao: string;
    armazem: string;
    lote?: string;
    quantidade: number;
    valorCompra: number;
    unidade: string;
  }
 export interface Draft {
  key: string;
  id: string; // Adicionando a propriedade 'id'
  documentType: string | undefined;
  introducaoType: string;
  artigos: Artigo[];
  numeroDocumento: string;
  serie: string | undefined;
  descricao: string;
  armazemOrigem: string | undefined;
  armazemDestino: string | undefined;
  dataCriacao: string; // Data de criação do rascunho
  nuitFornecedor: string; // Adicionando a propriedade 'nuitFornecedor'
  codigoFornecedor: string; // Adicionando a propriedade 'codigoFornecedor'
  nomeFornecedor: string; // Adicionando a propriedade 'nomeFornecedor'
  moradaFornecedor: string; // Adicionando a propriedade 'moradaFornecedor'
  localCarregamento: string; // Adicionando a propriedade 'localCarregamento'
  localDescarregamento: string; // Adicionando a propriedade 'localDescarregamento'
  tipoPagamento: string; // Adicionando a propriedade 'tipoPagamento'
  formaPagamento: string; // Adicionando a propriedade 'formaPagamento'
  }
  export interface Summary {
    merchandise: number;
    iva: number;
    discount: number;
    total: number;
  }