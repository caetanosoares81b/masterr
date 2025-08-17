export interface Item {
    id: number;
    sale_id: number;
    code: string;
    descricao: string;
    warehouse_id: number;
    batch: string;
    quantity: number;
    unit_price: string;
    medida: string;
    discount: string;
    iva: string;
    created_at: string;
    updated_at: string | null;
  }
  
  export interface Sale {
    id: number;
    user_id: number;
    nome:string;
    total:string;
    document_number: string;
    document_type: string;
    series_id: number;
    client_code: string;
    payment_condition: string;
    loading_location: string;
    unloading_location: string;
    emission_date: string;
    created_at: string;
    updated_at: string | null;
    series: string;
    items: Item[];
  }
  