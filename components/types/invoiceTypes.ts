// Em src/types/invoiceTypes.ts ou o arquivo onde você define os tipos
export interface Invoice {
    documentType: string;
    series: string;
    number: string;
    clientName: string;
    nif: string;
    clientInfo: {
      nome: string;
      telefone: string;
      endereco: string;
      email: string;
      nif: string;
    };
    sellerInfo: {
      nome: string;
      telefone: string;
      endereco: string;
      email: string;
      nif: string;
    };
    total?: number; // Adicione esta linha para incluir a propriedade total
  }
  