export interface Fornecedor {
    codigo: string;
    nome: string;
    morada: string;
    nuit: string;
  }

 export interface Artigo {
  
    key: string;
    codigo: string;
    descricao: string;
    armazem: string;
    lote?: string;
    quantidade: number;
    valorCompra: number;
    unidade: string;
    nuitFornecedor: string;
    codigoFornecedor: string;
    nomeFornecedor: string;
    localCarregamento: string;
    localDescarregamento: string;
    tipoPagamento: string;
    formaPagamento: string;
  }
  
 export interface Draft {
    key: string;
    documentType: string | undefined;
    introducaoType: string;
    artigos: Artigo[];
    numeroDocumento: string;
    serie: string | undefined;
    descricao: string;
    armazemOrigem: string | undefined;
    armazemDestino: string | undefined;
    dataCriacao: string;
    nuitFornecedor: string;
    codigoFornecedor: string;
    nomeFornecedor: string;
    localCarregamento: string;
    localDescarregamento: string;
    tipoPagamento: string;
    formaPagamento: string;
  }
  