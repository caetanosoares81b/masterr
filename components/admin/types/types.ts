// types/index.ts
export interface Empresa {
    codigo: string;
    descricao: string;
    nuit?: string;
    logotipo?: File;
    morada: string;
    provincia: string;
    distrito?: string;
    bairro?: string;
    numero?: string;
    capitalSocial?: string;
    email: string;
    telefones: string[];
    web?: string;
    segurancaSocial?: string;
    banco?: string;
    conta?: string;
    nib?: string;
    iban?: string;
    swift?: string;
  }
  
  export interface Serie {
    ano: number;
    descricao: string;
  }
  
  export interface Utilizador {
    codigo: string;
    nome: string;
    senha: string;
    posicao: 'Sub-Admin' | 'Supervisor' | 'Vendedor';
    modulos: string[];
    empresas: string[];
  }
  