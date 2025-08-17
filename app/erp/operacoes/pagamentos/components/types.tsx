// types.ts

// Define a interface para os artigos
export interface Artigo {
    codigo: string;
    artigo: string;
    valorTotal: number;
    desconto: number;
    qtd: number;
    total:number;}

export interface DocumentDetails {
    codigoFornecedor: string;
    nomeFornecedor: string;
    dataVencimento: string;
    moeda: string;
    documento: string;
    nrDocumento: string;
    total: number;
    desconto: number;
    artigos: Artigo[];
}
