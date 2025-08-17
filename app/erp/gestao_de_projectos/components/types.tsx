// src/components/types/projectTypes.ts

export interface ProjectFormValues {
    nome_projeto: string;
    data_inicio: string;
    data_previsao_conclusao?: string;
    data_conclusao?: string;
    id_colaboradores?: number;
    observacoes_projeto?: string;
    localizacao?: string;
    id: number;
  }
  
  export interface ProjectData extends ProjectFormValues {
      codigo: string;
      id: number;
      empresa_id: number;
      criado_em?: string;
      atualizado_em?: string;
      nome_colaborador?:string
      id_projeto:number;
  }