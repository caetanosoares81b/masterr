// localStorageUtil.ts

interface Artigo {
  key: string;
  codigo: string;
  descricao: string;
  armazem: string;
  lote?: string;
  quantidade: number;
  valorCompra: number;
  unidade: string;
}

interface Draft {
  key: string;
  id: string;  // Adicionando a propriedade 'id'
  documentType: string | undefined;
  introducaoType: string;
  artigos: Artigo[];
  numeroDocumento: string;
  serie: string | undefined;
  descricao: string; // Adicionando a propriedade 'descricao'
  armazemOrigem: string | undefined;
  armazemDestino: string | undefined;
  dataCriacao: string; // Data de criação do rascunho
}

// Função para gerar uma chave única para rascunhos
const generateDraftKey = (numeroDocumento: string): string =>
  `draft_${numeroDocumento}_${Date.now()}`;

// Função para obter todos os rascunhos do localStorage
export const getDraftsFromLocalStorage = (): Draft[] => {
  const drafts: Draft[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('draft_')) {
      const draftDataString = localStorage.getItem(key);
      if (draftDataString) {
        try {
          const draftData: Draft = JSON.parse(draftDataString);
          drafts.push(draftData);
        } catch (error) {
          console.error(`Erro ao analisar o rascunho com a chave ${key}:`, error);
        }
      }
    }
  }
  return drafts;
};

// Função para salvar dados no localStorage (documento ou rascunho)
export const saveDataToLocalStorage = (
  documentType: string | undefined,
  introducaoType: string,
  artigos: Artigo[],
  numeroDocumento: string,
  serie: string | undefined,
  descricao: string,
  armazemOrigem: string | undefined,
  armazemDestino: string | undefined,
  isDraft: boolean = false
): void => {
  const data: Draft = {
    key: isDraft ? generateDraftKey(numeroDocumento) : 'compras',
    id: `${Date.now()}_${Math.random()}`,  // Gerando um ID único
    documentType,
    introducaoType,
    artigos,
    numeroDocumento,
    serie,
    descricao,
    armazemOrigem,
    armazemDestino,
    dataCriacao: new Date().toISOString(), // Registra a data de criação
  };

  const key = isDraft ? data.key : 'compras';
  localStorage.setItem(key, JSON.stringify(data));
};

// Função para obter um documento específico do localStorage
export const getDataFromLocalStorage = (): Draft | null => {
  const data = localStorage.getItem('compras');
  return data ? JSON.parse(data) : null;
};

// Função para remover um rascunho específico do localStorage
export const removeDraftFromLocalStorage = (key: string): void => {
  localStorage.removeItem(key);
};
