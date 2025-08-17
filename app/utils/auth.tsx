import { ReactNode } from "react";

// Definição dos papéis
export const roles = {
  ADMIN: 'admin',
  SUPERVISOR: 'supervisor',
  OPERATOR: 'operator',
  CUSTOMIZED: 'customized',
  SUPER_ADMIN: 'super_admin',

};

// Usuários fictícios para simular um banco de dados
export const users = [
  { username: 'admin', password: 'admin123', role: roles.ADMIN },
  { username: 'supervisor', password: 'supervisor123', role: roles.SUPERVISOR },
  { username: 'operator', password: 'operator123', role: roles.OPERATOR },
  { username: 'custom', password: 'custom123', role: roles.CUSTOMIZED },
  { username: 'superadmin', password: 'superadmin123', role: roles.SUPER_ADMIN },
  { username: 'user', password: 'user123', },
];

// types.ts
export interface DocumentItem {
  description: string;
  quantity: number;
  price: number;
}

export interface DocumentType {
  name: ReactNode;
  id: number;
  title: string;
  type: DocumentTypeEnum;
  date: string;
  dueDate: string;
  companyAddress: string;
  companyTaxId: string;
  items: DocumentItem[];
  total: number;
  clientId:string
}

export interface DocumentTypeOption {
  id: string;
  name: string;
}

export enum DocumentTypeEnum {
  FACTURA = 'Factura',
  VD = 'VD',
  PROFORMA = 'Proforma',
  GUIA_DE_MARCHA = 'Guia de Marcha',
  GUIA_DE_REMESSA = 'Guia de Remessa',
}
export interface Client {
  id: string;
  name: string;
}

// Função de autenticação
  export const authenticateUser = ({ username, password }:any) => {
// Encontra o usuário correspondente
    const user = users.find(
      
      (u) => u.username === username && u.password === password

      
    );
  console.log(user,users)
// Se o usuário for encontrado, 
 //retorna o papel;//
//caso contrário, retorna null//
//return user ? user.role : null;//
  };
  