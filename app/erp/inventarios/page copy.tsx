"use client"
import { Tabs } from "antd";

import InventarioForm from "./components/inventarioForms";
import ErpLayout from "@/components/admin/erpl4tout";
import DocumentList from "./components/listagem";

const { TabPane } = Tabs;

const EmptyTabPanel = () => {
  return (
    <ErpLayout>
    <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg">

      <Tabs defaultActiveKey="1" >
        <TabPane tab="Inventarios" key="1">
         <InventarioForm/>
        </TabPane>
        <TabPane tab="Listar Inventario" key="2">
          <DocumentList />
        </TabPane>
      </Tabs>
    </div>
    </ErpLayout>
  );
};

export default EmptyTabPanel;
