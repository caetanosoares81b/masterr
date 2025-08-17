"use client";
import ErpLayout from "@/components/admin/erpl4tout";
import { GlobalForm } from "@/components/formBg";
import { Empresa } from "@/components/types/companyType";
import {
  CloseOutlined,
  DownOutlined,
  EditOutlined,
  FilePdfFilled,
  PrinterOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { Button, Form, Space, message, Table, Input, Spin, Menu, Dropdown, notification, theme, Tag, Drawer, Descriptions } from "antd";

import { jwtDecode, JwtPayload } from "jwt-decode";
import { useEffect, useState, useRef } from "react";

import { decode } from "jsonwebtoken";
import { useLanguage } from "@/app/context/LanguageContext";
import PermissionValidator from "@/components/validator";
import { useLogin } from "@/app/context/AuthContext";
import { printFormData, printIvaData } from "@/app/erp/artigos/iva/components/print";
import AdminLayout from "@/components/admin/dashbord/adminDashboard";

// Add these utility functions at the top of the file
const isTokenExpired = (decodedToken: DecodedToken | null): boolean => {
  if (!decodedToken || !decodedToken.exp) return true;
  return Date.now() >= decodedToken.exp * 1000;
};

const validateToken = (token: string | null): DecodedToken | null => {
  if (!token) return null;
  try {
    const decoded = jwtDecode<DecodedToken>(token);
    if (isTokenExpired(decoded)) {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
};

interface Iva {
  codigo: string;
  id: string;
  descricao: string;
  taxa: string;
  em_vigor: boolean; // novo campo
}

interface DecodedToken extends JwtPayload {
  plano: any;
  empresa_id: number;
  empresa: any;
  id: number;
  perfil: string;
  email: string;
  exp: number;
  nome: string;
  posicao: string;
  empresas: string; // String JSON, ex: '["Empresa A", "Empresa C"]'
  permissions?: {
    iva?: {
      create?: boolean;
      edit?: boolean;
      view?: boolean;
    };
  };
  isAdmin?: boolean;
}

const Ivas = () => {
  const [form] = Form.useForm();
  const [ivas, setivas] = useState<Iva[]>([]);
  const [editingIvas, setEditingIvas] = useState<any | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<number | null>(null);
  const [printData, setPrintData] = useState<Empresa>();
  const [companyId, setCompanyId] = useState<any>();
  const [user, setUser] = useState<string | null>(null);
  const [selectedIvas, setSelectedIvas] = useState<Iva | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);

  const { useToken } = theme;
  const { token } = useToken();
  const backgroundColor = token?.colorBgContainer;
  const textColor = token?.colorText;
  const { language } = useLanguage();
  const [logo, setLogo] = useState<string | null>(null);
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
  const [filteredData, setFilteredData] = useState<Iva[]>([]);
  const [permissionCreate, setPermissionCreate] = useState(false);
  const [permissionEdit, setPermissionEdit] = useState(false);
  const [permissionView, setPermissionView] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout>();
  const { token: authToken, logout, isAuthenticated } = useLogin();
  const decodeToken = (token: string | null) => {
    if (!token) {
      return null;
    }
    try {
      const decodedToken = jwtDecode<DecodedToken>(token);
      return decodedToken;
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
      notification.error({
        message: language === "pt" ? 'Sessão expirada' : "Session expired",
        description: language === "pt" ? 'A sua sessão expirou, por favor volte a fazer login.' : "Your session has expired, please log in again.",
      });
      logout();
      return null;
    }
  };

  useEffect(() => {
    if (!authToken) return;

    try {
      const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
      const companyData = localStorage.getItem("companyData");
      const storedLogo = localStorage.getItem("logoImage");

      if (storedLogo) {
        setLogo(storedLogo);
      }

      if (decodedUser.isAdmin === true && companyData) {
        const companyDataJson = JSON.parse(companyData);
        setPermissionCreate(true);
        setPermissionEdit(true);
        setPermissionView(true);
        setUserId(null);
        setUser("admin");
        setLogo(companyDataJson.logotipoUrl);
        setCompanyId(companyDataJson.id);
        setPrintData(companyDataJson);
        // Load IVAs for admin
        loadivas(companyDataJson.id);
      } else if (decodedUser.permissions?.iva) {
        const { create, edit, view } = decodedUser.permissions.iva;
        setPermissionCreate((prev) => prev || !!create);
        setPermissionEdit((prev) => prev || !!edit);
        setPermissionView((prev) => prev || !!view);
        setUser(decodedUser.nome);
        setUserId(decodedUser.id);
        setCompanyId(decodedUser.empresa_id);
        setPrintData(decodedUser.empresa);
        // Load IVAs for regular user
        loadivas(decodedUser.empresa_id);
      }
    } catch (error) {
      console.error("Erro ao decodificar o token:", error);
      setLoading(false);
    }
  }, [authToken]); // Only depend on authToken
  

  const handleSearch = (value: string) => {
    const lowerCaseValue = value.trim().toLowerCase();
    if (value) {
      setFilteredData(
        ivas.filter(
          ({ id, descricao }: any) =>
            id.toString().toLowerCase().includes(lowerCaseValue) ||
            descricao.toLowerCase().includes(lowerCaseValue)
        )
      );
    } else {
      setFilteredData(ivas);
    }
  };

  // Função para carregar os armazéns do backend com base no userId
  const loadivas = async (id: number) => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    setLoading(true);

   

    try {
      const response = await fetch(`${URL_BASE}/ivas/user/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao carregar os Iva" : "Error loading Iva");
      const data = await response.json();

      const sortedData = data.sort((a: any, b: any) => b.id - a.id); // Ordenação decrescente por 'id'

      // Atualizando os estados com os dados ordenados
      setivas(data);
      setFilteredData(sortedData); // Inicializa o estado filtrado com todos os dados
   setLoading(false);
    } catch (error) {
      console.error(language === "pt" ? "Erro ao carregar os Iva:" : "Error loading Iva:", error);
      message.error(language === "pt" ? "Erro ao carregar os Iva." : "Error loading Iva.");
    } finally {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      setLoading(false);
    }
  };

  console.log(companyId);
  const onFinish = async (values: any) => {
    setLoading(true);
    console.log(companyId);
    if (!companyId) {
      message.error(language === "pt" ? 'Erro ao obter dados da empresa.' : 'Failed to retrieve company data.');
      return;
    }
    const IvasData = { ...values, userId: userId, empresa_id: companyId }; // Incluindo user_id

    try {
      const response = editingIvas
        ? await fetch(`${URL_BASE}/ivas/${editingIvas.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(IvasData),
          })
        : await fetch(`${URL_BASE}/ivas`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
            },
            body: JSON.stringify(IvasData),
          });
      if (response.status === 400 && response.ok === false) {
        const responseData = await response.json();
        message.error(`${responseData.error || "erro ao salvar tente novamente"} `);
        return;
      }
      if (!response.ok) {
        const errorData = await response.json(); // Lê a mensagem de erro do backend
        console.error("Erro do backend:", errorData);
        throw new Error(errorData.message || (language === "pt" ? "Erro ao salvar o Iva" : "Error saving Iva"));
      }

      message.success(
        editingIvas
          ? language === "pt" ? "Iva atualizado com sucesso!" : "Iva updated successfully!"
          : language === "pt" ? "Iva cadastrado com sucesso!" : "Iva registered successfully!"
      );
      setEditingIvas(null);
      setIsModalVisible(false);
      form.resetFields();
      loadivas(companyId);
    } catch (error: any) {
      console.error(language === "pt" ? "Erro ao salvar o Iva:" : "Error saving Iva:", error.message);
      message.error(error.message); // Exibe a mensagem de erro do backend no frontend
    } finally {
      setLoading(false);
    }
  };
  const codigo_Ivas = selectedIvas?.id || "";
  // Função para excluir o armazém
  const deleteIvas = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/ivas/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
      if (!response.ok) throw new Error(language === "pt" ? "Erro ao excluir o Iva" : "Error deleting Iva");
      message.success(language === "pt" ? "Iva excluído com sucesso!" : "Iva deleted successfully!");
      loadivas(companyId);
    } catch (error) {
      console.error(language === "pt" ? "Erro ao excluir o Iva:" : "Error deleting Iva:", error);
      message.error(language === "pt" ? "Erro ao excluir o Iva." : "Error deleting Iva.");
    } finally {
      setLoading(false);
    }
  };
  const checkCodigoExists = (codigo: string) => {
    return ivas.some((Ivas) => Ivas?.codigo === codigo);
  };

  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.codigo) {
      const exists = checkCodigoExists(changedValues.codigo);
      setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
    }
  };
  const editIvas = (record: any) => {
    setEditingIvas(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const toggleIvaStatus = async (id: string, currentStatus: boolean) => {
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/ivas/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
        body: JSON.stringify({ 
          em_vigor: !currentStatus,
          empresa_id: companyId 
        }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || (
          language === "pt" 
            ? "Erro ao atualizar status do IVA" 
            : "Error updating IVA status"
        ));
      }
  
      message.success(
        language === "pt" 
          ? !currentStatus 
            ? "IVA colocado em vigor com sucesso!" 
            : "IVA desativado com sucesso!"
          : !currentStatus 
            ? "IVA activated successfully!" 
            : "IVA deactivated successfully!"
      );
      
      await loadivas(companyId);
    } catch (error: any) {
      console.error(error);
      message.error(
        error.message || (
          language === "pt" 
            ? "Erro ao atualizar status do IVA" 
            : "Error updating IVA status"
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDrawerClose = () => {
    setIsDrawerVisible(false);
  };

  const columns = [
    {
      title: language === "pt" ? "Código" : "Code",
      dataIndex: "codigo",
      key: "codigo",
    },
    {
      title: language === "pt" ? "Taxa (%)" : "Tax (%)",
      dataIndex: "taxa",
      key: "taxa",
    },
    {
      title: language === "pt" ? "Descrição" : "Description",
      dataIndex: "descricao",
      key: "descricao",
    },
    {
      title: language === "pt" ? "Status" : "Status",
      key: "em_vigor",
      render: (_: any, record: Iva) => (
        <Tag color={record.em_vigor ? "success" : "default"}>
          {record.em_vigor 
            ? (language === "pt" ? "Em Vigor" : "Active") 
            : (language === "pt" ? "Inativo" : "Inactive")}
        </Tag>
      ),
    }
  ];

  const handleMenuClick = ({ key }: any) => {
    if (key === "printCurrent") {
      if (!selectedIvas) {
        message.warning(language === "pt" ? "Selecione um item" : "Select an item");
        return;
      }

      printFormData(selectedIvas, printData, user, logo);
    } else if (key === "printAll") {
      printIvaData(ivas, printData, user, logo); // Você pode criar ou chamar uma função para imprimir todos os itens
    }
  };

  const menu = (
    <Menu onClick={handleMenuClick}>
      <Menu.Item key="printCurrent">
        {language === "pt" ? "Imprimir Item Atual" : "Print Current Item"}
      </Menu.Item>
      <Menu.Item key="printAll">
        {language === "pt" ? "Imprimir Tudo" : "Print All"}
      </Menu.Item>
    </Menu>
  );

  return (
    <AdminLayout>
      <div className="flex justify-between gap-4">
        {/* Left Panel - IVA Details */}
        <div className="w-1/4 min-w-[300px] space-y-4">
          {selectedIvas ? (
            <>
              <Button
                type="primary"
                onClick={() => toggleIvaStatus(selectedIvas.id, selectedIvas.em_vigor)}
                style={{ width: '100%' }}
                loading={loading}
                size="large"
              >
                {selectedIvas.em_vigor ? 
                  (language === "pt" ? "Desativar IVA" : "Deactivate IVA") : 
                  (language === "pt" ? "Colocar IVA em Vigor" : "Activate IVA")}
              </Button>

              <div className="bg-slate-50 rounded-lg p-5">
                <Descriptions column={1} bordered>
                  <Descriptions.Item label={language === "pt" ? "Código" : "Code"}>
                    {selectedIvas.codigo}
                  </Descriptions.Item>
                  <Descriptions.Item label={language === "pt" ? "Taxa" : "Tax"}>
                    {selectedIvas.taxa}%
                  </Descriptions.Item>
                  <Descriptions.Item label={language === "pt" ? "Descrição" : "Description"}>
                    {selectedIvas.descricao}
                  </Descriptions.Item>
                  <Descriptions.Item label={language === "pt" ? "Status" : "Status"}>
                    <Tag color={selectedIvas.em_vigor ? "green" : "default"}>
                      {selectedIvas.em_vigor ? 
                        (language === "pt" ? "Em Vigor" : "Active") : 
                        (language === "pt" ? "Inativo" : "Inactive")}
                    </Tag>
                  </Descriptions.Item>
                </Descriptions>
              </div>
            </>
          ) : (
            <div className="bg-slate-50 rounded-lg p-5 text-center text-gray-500">
              {language === "pt" ? 
                "Selecione um IVA para ver os detalhes" : 
                "Select an IVA to view details"}
            </div>
          )}
        </div>

        {/* Right Panel - Table */}
        <div className="flex-1">
          <GlobalForm style={{ backgroundColor: backgroundColor }}>
            <div className="bg-slate-50 rounded-lg p-5">
              <Space direction="vertical" size="large" className="w-full">
                <Input.Search
                  placeholder={language === "pt" ? "Pesquise por código ou descrição" : "Search by code or description"}
                  allowClear
                  enterButton={language === "pt" ? "Pesquisar" : "Search"}
                  size="large"
                  onSearch={handleSearch}
                  onChange={(e) => handleSearch(e.target.value)}
                />

                <Table
                  columns={columns}
                  dataSource={filteredData}
                  rowKey="id"
                  pagination={{
                    pageSize: 5,
                    showSizeChanger: false,
                    showQuickJumper: true,
                  }}
                  onRow={(record) => ({
                    onClick: () => {
                      setSelectedIvas(record);
                    },
                    className: selectedIvas?.id === record.id ? 'bg-blue-50' : ''
                  })}
                />
              </Space>
            </div>
          </GlobalForm>
        </div>
      </div>
    </AdminLayout>
  );
}
export default Ivas