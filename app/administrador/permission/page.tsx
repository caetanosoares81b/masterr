"use client";
import { useEffect, useState } from "react"; // Add useEffect import
import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import { Table, Checkbox, Collapse, Button, Typography, Input, message, Select, Space } from "antd";
import { decode } from 'jsonwebtoken'; // Add jwt-decode import
import { useLanguage } from "@/app/context/LanguageContext";


const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

interface DecodedToken {
  id: string;
  plano: string;
  empresa: {
    id: string;
  };
  empresa_id: string;
}

// Add interface for permission response
interface Permission {
  id: string;
  key: string;
  category: string;
  create: boolean;
  edit: boolean;
  view: boolean;
}

interface AppPermission {
  key: string;
  name: string;
  actions: string[];
}

interface User {
  id: string;
  name: string;
  username: string;
}
const { Panel } = Collapse;
const { Title } = Typography;
const { Search } = Input;

interface PermissionCategory {
  title: string;
  permissions: AppPermission[]; // Use AppPermission aqui também
}

const permissionCategories: PermissionCategory[] = [
  {
    title: "Administrador",
    permissions: [
      { key: "acesso_admin", name: "Acesso ao Admin", actions: ["Visualizar"] },
      { key: "admin_dashboard", name: "Painel", actions: ["Visualizar"] },
      { key: "series", name: "Séries", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "usuarios", name: "Utilizador", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "ferramentas", name: "Ferramentas", actions: ["Criar", "Editar", "Visualizar"] },
    ],
  },
  {
    title: "Configurações",
    permissions: [
      {key:"acesso_config", name:"Acesso às Configurações", actions:["Visualizar"]},
    ]
  },
  {
    title: "POS",
    permissions: [
      { key: "acesso_pos", name: "Acesso ao POS", actions: ["Visualizar"] },
      { key: "abrir_caixa", name: "Abrir Caixa", actions: ["Criar"] },
      { key: "fechar_caixa", name: "Fechar Caixa", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "devolucao", name: "Devolução", actions: ["Criar", "Editar", "Visualizar"] },
    ],
  },
  {
    title: "ERP",
    permissions: [
      {key:"acesso_erp", name:"Acesso ao ERP", actions:["Visualizar"]},
      { key: "erp_dashboard", name: "Painel", actions: ["Visualizar"] },
      { key: "artigos", name: "Artigos", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "ivas", name: "IVAs", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "familias", name: "Famílias", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "sub_familia", name: "Sub-família", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "armazens", name: "Armazéns", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "clientes", name: "Clientes", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "fornecedores", name: "Fornecedores", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "projectos", name: "Projetos", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "colaboradores", name: "Colaboradores", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "outras", name: "Outras", actions: ["Criar", "Editar", "Visualizar"] },
    ],
  },
  {
    title: "Operações",
    permissions: [
      { key: "inventarios", name: "Inventários", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "vendas", name: "Vendas", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "compras", name: "Compras", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "recebimentos", name: "Recebimentos", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "pagamentos", name: "Pagamentos", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "despesas", name: "Despesas", actions: ["Criar", "Editar", "Visualizar"] },
      { key: "relatorios", name: "Relatórios", actions: [
        "Visualizar"] },
    ],
  },
  {
    title: "Relatório Financeiro",
    permissions: [
      { key: "relatorio_financeiro", name: "Relatório Financeiro", actions: ["Visualizar"] },
    ],
  },
];

interface PermissionState {
  [key: string]: {
    [action: string]: boolean | undefined;
  };
}
  
// Remove axios import and add fetch helper function
const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem("user");
  if (!token) {
    throw new Error("Token não encontrado");
  }

  const headers = new Headers({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers,
  });

  const response = await fetch(`${URL_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

const AccessManagementForm: React.FC = () => {
  const [permissions, setPermissions] = useState<PermissionState>({});
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const { language } = useLanguage();
  const [users, setUsers] = useState<UserResponse['data']>([]);
  // Move useEffect inside component
  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
      
      
        if (!decodedUser.plano) {
          setUserId(decodedUser.id);
          setCompanyId(decodedUser.empresa_id);
          fetchUtilizadores(decodedUser.empresa.id);
          return;
        }
        
        if (companyData) {
          const companyDataJson = JSON.parse(companyData);
          setUserId(null);
          setCompanyId(companyDataJson.id);
          fetchUtilizadores(companyDataJson.id);
          return;
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  // Update fetchUtilizadores function
  const fetchUtilizadores = async (empresaId: string) => {
    if (!empresaId) return;
    setLoading(true);
    try {
      const [usersResponse, permissionsResponse] = await Promise.all([
        fetch(`${URL_BASE}/listarUser/${empresaId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        }),
        fetch(`${URL_BASE}/permissions`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
          },
        })
      ]);
  
      if (!usersResponse.ok || !permissionsResponse.ok) {
        throw new Error(language === "pt" ? 
          "Erro ao carregar utilizadores ou permissões" : 
          "Error loading users or permissions"
        );
      }
  
      const { success, data: usersData }: UserResponse = await usersResponse.json();
      const permissionsData = await permissionsResponse.json();
  
      if (success && usersData) {
        setUsers(usersData);
      }
  
      if (permissionsData) {
        const permissionState: PermissionState = {};
        permissionsData.forEach((permission: Permission) => {
          permissionState[permission.key] = {
            Criar: permission.create,
            Editar: permission.edit,
            Visualizar: permission.view
          };
        });
        setPermissions(permissionState);
      }
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      message.error(language === "pt" ? 
        "Erro ao carregar permissões" : 
        "Error loading permissions"
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (key: string, action: string) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [action]: !prev[key]?.[action],
      },
    }));
  };

  // Add this interface for the user response
  interface UserResponse {
    success: boolean;
    data: {
      id: number;
      codigo: string;
      nome: string;
      email: string;
      posicao: string;
      modulos: string;
    }[];
  }

  // Update handleSearch function
  const handleSearch = async (value: string) => {
    if (!companyId || !value.trim()) return;
    setSearchTerm(value);
    setLoading(true);
    try {
      const response = await fetch(`${URL_BASE}/listarUser/${companyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
        },
      });
  
      if (!response.ok) {
        throw new Error(language === "pt" ? 
          "Erro ao buscar usuário" : 
          "Error searching user"
        );
      }
  
      const { success, data }: UserResponse = await response.json();
      
      if (success && data) {
        // Filter users based on search term
        const filteredUsers = data.filter(user => 
          user.nome.toLowerCase().includes(value.toLowerCase()) ||
          user.email.toLowerCase().includes(value.toLowerCase()) ||
          user.codigo.toLowerCase().includes(value.toLowerCase())
        );
  
        if (filteredUsers.length > 0) {
          // Transform user data to match your User interface
          const foundUser: User = {
            id: filteredUsers[0].id.toString(),
            name: filteredUsers[0].nome,
            username: filteredUsers[0].email
          };
          setSelectedUser(foundUser);
        } else {
          message.warning(language === "pt" ? 
            "Nenhum usuário encontrado" : 
            "No user found"
          );
          setSelectedUser(null);
        }
      } else {
        message.error(language === "pt" ? 
          "Erro ao buscar usuário" : 
          "Error searching user"
        );
        setSelectedUser(null);
      }
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      setSelectedUser(null);
      message.error(language === "pt" ? 
        "Erro ao buscar usuário" : 
        "Error searching user"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredPermissions = (permissions: AppPermission[]) => // Use AppPermission aqui também
    permissions.filter((permission) =>
      permission.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Update salvarAlteracoes function to use the correct endpoints
  const salvarAlteracoes = async () => {
    if (!selectedUser || !companyId) {
        message.error("Selecione um usuário e verifique se a empresa está definida.");
        return;
    }

    try {
        setLoading(true);
        
        // Mapeie todas as permissões com usuário e empresa
        const permissionsToSave = Object.entries(permissions).map(([key, actions]) => ({
            key,
            category: permissionCategories.find(cat => 
                cat.permissions.some(p => p.key === key)
            )?.title || "Other",
            create: actions.Criar || false,
            edit: actions.Editar || false,
            view: actions.Visualizar || false,
            userId: selectedUser.id,
            companyId: companyId // Adiciona o ID da empresa
        }));

        // Primeiro, busque todas as permissões existentes do usuário na empresa
        const existingPermissions = await fetchApi(
            `/permissions/user/${selectedUser.id}/company/${companyId}`
        );

        // Crie um mapa das permissões existentes para fácil acesso
        const existingPermissionsMap = existingPermissions.reduce((acc: any, curr: any) => {
            acc[curr.key] = curr;
            return acc;
        }, {});

        // Atualize ou crie as permissões
        await Promise.all(permissionsToSave.map(async (permission) => {
            const existingPermission = existingPermissionsMap[permission.key];
            
            try {
                if (existingPermission) {
                    // Atualiza permissão existente
                    await fetchApi(`/permissions/${existingPermission.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({
                            ...permission,
                            id: existingPermission.id
                        })
                    });
                } else {
                    // Cria nova permissão
                    await fetchApi('/permissions', {
                        method: 'POST',
                        body: JSON.stringify(permission)
                    });
                }
            } catch (error) {
                console.error(`Erro ao salvar permissão ${permission.key}:`, error);
                throw error;
            }
        }));

        message.success("Permissões salvas com sucesso!");
        
        // Recarrega as permissões do usuário
        await loadUserPermissions(selectedUser.id);
        
    } catch (error) {
        console.error("Erro ao salvar permissões:", error);
        message.error("Erro ao salvar permissões. Por favor, tente novamente.");
    } finally {
        setLoading(false);
    }
};

  // Add function to load permissions by category
  const loadPermissionsByCategory = async (category: string) => {
    try {
      const response = await fetchApi(`/permissions/category/${category}`);
      if (response) {
        const categoryPermissions = response.reduce((acc: PermissionState, curr: Permission) => {
          acc[curr.key] = {
            Criar: curr.create,
            Editar: curr.edit,
            Visualizar: curr.view
          };
          return acc;
        }, {});
        setPermissions(prev => ({...prev, ...categoryPermissions}));
      }
    } catch (error) {
      console.error(`Erro ao carregar permissões da categoria ${category}:`, error);
    }
  };

  const handleUserSelect = async (value: string) => {
    const selectedUserData = users.find(user => user.id.toString() === value);
    if (selectedUserData) {
      setSelectedUser({
        id: selectedUserData.id.toString(),
        name: selectedUserData.nome,
        username: selectedUserData.email
      });
      await loadUserPermissions(selectedUserData.id.toString()); // Carregar permissões para o usuário selecionado
    }
  };

  // Function to load permissions for the selected user
  const loadUserPermissions = async (userId: string) => {
    try {
        if (!companyId) {
            throw new Error("ID da empresa não encontrado");
        }

        const response = await fetchApi(`/permissions/user/${userId}/company/${companyId}`);
        if (response) {
            const permissionState: PermissionState = {};
            response.forEach((permission: Permission) => {
                permissionState[permission.key] = {
                    Criar: permission.create,
                    Editar: permission.edit,
                    Visualizar: permission.view
                };
            });
            setPermissions(permissionState);
        } else {
            setPermissions({});
        }
    } catch (error) {
        console.error("Erro ao carregar permissões do usuário:", error);
        message.error("Erro ao carregar permissões do usuário.");
        setPermissions({});
    }
};

  return (
    <AdminLayout>
      <div style={{ padding: 20, maxWidth: 800, margin: "auto" }}>
        <Title level={3}>Gestão de Acessos</Title>
        
        <Select
          showSearch
          placeholder={language === "pt" ? "Selecione um usuário" : "Select a user"}
          style={{ width: '100%', marginBottom: 20 }}
          loading={loading}
          onChange={handleUserSelect}
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={users.map(user => ({
            value: user.id.toString(),
            label: `${user.nome} (${user.email}) - ${user.codigo}`
          }))}
        />

        {selectedUser && (
          <Typography.Text style={{ marginBottom: 10, display: "block" }}>
            {language === "pt" ? "Usuário selecionado: " : "Selected user: "}
            {selectedUser.name} ({selectedUser.username})
          </Typography.Text>
        )}

        <Collapse accordion>
          {permissionCategories.map((category) => (
            <Panel header={
              <Space>
                {category.title}
                <Button size="small" onClick={(e) => {
                  e.stopPropagation(); // Prevent collapse from toggling
                  const newPermissions = { ...permissions };
                  category.permissions.forEach(permission => {
                    newPermissions[permission.key] = {
                      Criar: true,
                      Editar: true,
                      Visualizar: true,
                    };
                  });
                  setPermissions(newPermissions);
                }}>
                  Selecionar Tudo
                </Button>
              </Space>
            } key={category.title}>
              <Table
                columns={[
                  {
                    title: "Permissão",
                    dataIndex: "name",
                    key: "name",
                  },
                  ...["Criar", "Editar", "Visualizar"].map((action) => ({
                    title: action,
                    dataIndex: action,
                    key: action,
                    render: (_: any, record: { actions: string | string[]; key: string; }) =>
                      record.actions.includes(action) ? (
                        <Checkbox
                          checked={permissions[record.key]?.[action] || false}
                          onChange={() => togglePermission(record.key, action)}
                        />
                      ) : null,
                  })),
                ]}
                dataSource={filteredPermissions(category.permissions)}
                pagination={false}
                rowKey="key"
              />
            </Panel>
          ))}
        </Collapse>
        <Button type="primary" style={{ marginTop: 20 }} onClick={salvarAlteracoes}>
          Salvar Alterações
        </Button>
      </div>
    </AdminLayout>
  );
};

export default AccessManagementForm;