// pages/admin/empresa/EmpresaPage.tsx
"use client";

import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import { Tabs, Card } from "antd";
import { useState } from "react";

import EmpresaForm from "@/components/admin/forms/EmpresaForms";
import ListagemEmpresas from "@/components/admin/forms/list";
import AdminHeader from "@/components/admin/AdminHeader";

const { TabPane } = Tabs;

export interface Empresa {
  id: number;
  codigo: string;
  descricao: string;
  nuit: string;
  logotipoUrl?: string;
}

const EmpresaPage = () => {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);

  // Função para adicionar uma nova empresa à lista
  const adicionarEmpresa = (novaEmpresa: Empresa) => {
    setEmpresas([...empresas, novaEmpresa]);
  };

  return (
    <div>
      <AdminHeader />
  
    <div  style={{
      padding: "24px",
      background: "#fff",
      minHeight: "calc(100vh - 64px)", // Ajusta para cobrir o restante da tela
      transition: "all 0.3s",
    }}>

      <div style={{margin: "0 auto" }}>
        <Tabs defaultActiveKey="1" >
          <TabPane tab="Cadastro de Empresa" key="1">
          <EmpresaForm />
          </TabPane>
          <TabPane tab="Listagem de Empresas" key="2">
           <ListagemEmpresas/>
          </TabPane>
        </Tabs>
      </div>
    </div>
    </div>
  );
};

export default EmpresaPage;
