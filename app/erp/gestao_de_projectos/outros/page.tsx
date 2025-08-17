"use client";
import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message, Spin, Table, Space, Divider, Menu, Dropdown } from 'antd';
import { GlobalForm } from '@/components/formBg';
import { useLanguage } from "@/app/context/LanguageContext";
import { CloseOutlined, DownOutlined, EditOutlined, FilePdfFilled, PrinterOutlined, SaveOutlined } from "@ant-design/icons";
import ErpLayout from '@/components/admin/erpl4tout';
import { decode } from 'jsonwebtoken';
import { Empresa } from '@/components/types/companyType';
import { printClientData, printFormData } from './components/print';
import PermissionValidator from '@/components/validator';
import { useLogin } from "@/app/context/AuthContext";
import { theme } from 'antd';

interface DecodedToken {
    empresa_id: any;
    plano: any;
    empresa: any;
    nome: string;
    id: string;
    permissions?: {
        outras?: {
            create?: boolean;
            edit?: boolean;
            view?: boolean;
        };
    };
    isAdmin?: boolean;
}

interface OtherProjectBackendData {
    id: number;
    codigo: string;
    descricao: string;
    empresa_id: number;
}

interface OtherProjectData {
    id_projeto: number;
    codigo: string;
    descricao: string;
    empresa_id: number;
}

interface OtherProjectFormValues {
    codigo: string;
    descricao: string;
}

const OtherProjectsForm: React.FC = () => {
    const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState<any>(null);
    const [projects, setProjects] = useState<OtherProjectData[]>([]);
    const [filteredData, setFilteredData] = useState<OtherProjectData[]>([]);
    const [fetching, setFetching] = useState<boolean>(true);
    const [companyId, setCompanyId] = useState<any>();
    const [editingProject, setEditingProject] = useState<any | null>(null);
    const [selectedProject, setSelectedProject] = useState<OtherProjectData | null>(null);
    const [showUpdateButton, setShowUpdateButton] = useState(false);
    const [printData, setPrintData] = useState<OtherProjectData>();
    const [user, setUser] = useState<string | null>(null);
    const [company, setCompany] = useState<Empresa>();
    const { language } = useLanguage();

    const [permissionCreate, setPermissionCreate] = useState(false);
    const [permissionEdit, setPermissionEdit] = useState(false);
    const [permissionView, setPermissionView] = useState(false);

    const { token: themeToken } = theme.useToken();
    const backgroundColor = themeToken.colorBgContainer;
    const [logo, setLogo] = useState<string | null>(null);
    const { token: authToken, logout, isAuthenticated } = useLogin();

    const loadUserFromToken = () => {
        const token = localStorage.getItem("user");
        const companyData = localStorage.getItem("companyData");
        if (token) {
            try {
                const decodedUser: DecodedToken = decode(token) as DecodedToken;
                if (decodedUser.permissions && decodedUser.permissions.outras) {
                    const { create, edit, view } = decodedUser.permissions.outras;
                    setPermissionCreate(!!create);
                    setPermissionEdit(!!edit);
                    setPermissionView(!!view);
                }
                if (decodedUser.plano) {
                    setUser(decodedUser.nome);
                    setUserId(decodedUser.id);
                    setCompanyId(decodedUser.empresa_id);
                    setPrintData(decodedUser.empresa);
                    setCompany(decodedUser.empresa);
                    return;
                }
                if (companyData) {
                    const companyDataJson = JSON.parse(companyData);
                    setUserId(null);
                    setUser("admin");
                    setPermissionCreate(true);
                    setPermissionEdit(true);
                    setPermissionView(true);
                    setCompanyId(companyDataJson.id);
                    setPrintData(companyDataJson);
                    setCompany(companyDataJson);
                    return;
                }
            } catch (error) {
                console.error("Erro ao decodificar o token:", error);
                message.error(language === "pt" ? "Erro ao decodificar o token." : "Error decoding the token.");
            }
        }
    };

    useEffect(() => {
        if (!authToken) return;

        try {
            const decodedUser: DecodedToken = decode(authToken) as DecodedToken;
            console.log(decodedUser);

            const companyData = localStorage.getItem("companyData");
            const storedLogo = localStorage.getItem("logoImage");

            if (storedLogo) {
                setLogo(storedLogo);
            }

            if (decodedUser.isAdmin && companyData) {
                const companyDataJson = JSON.parse(companyData);
                setPermissionCreate(true);
                setPermissionEdit(true);
                setPermissionView(true);
                setUserId(null);
                setUser("admin");
                setLogo(companyDataJson.logotipoUrl);
                setCompanyId(companyDataJson.id);
                setPrintData(companyDataJson);
                setCompany(companyDataJson);
                return;
            }

            if (decodedUser.permissions?.outras) {
                const { create, edit, view } = decodedUser.permissions.outras;

                // Ensure true is never changed to false
                setPermissionCreate((prev) => prev || !!create);
                setPermissionEdit((prev) => prev || !!edit);
                setPermissionView((prev) => prev || !!view);

                setUser(decodedUser.nome);
                setUserId(decodedUser.id);
                setCompanyId(decodedUser.empresa_id);
                setPrintData(decodedUser.empresa);
                setCompany(decodedUser.empresa);
            }
        } catch (error) {
            console.error("Erro ao decodificar o token:", error);
        }
    }, [authToken]);

    const fetchProjects = async () => {
        if (!companyId) return;
        try {
            setFetching(true);
            const token = localStorage.getItem("user");
            const response = await fetch(`${URL_BASE}/outros-projetos/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || (language === "pt" ? "Erro ao buscar projetos." : "Error fetching projects."));
            }

            const data = await response.json();
            const mappedProjects: OtherProjectData[] = data.map((project: OtherProjectBackendData) => ({
                id_projeto: project.id,
                codigo: project.codigo,
                descricao: project.descricao,
                empresa_id: project.empresa_id,
            }));
            setProjects(mappedProjects);
            setFilteredData(mappedProjects);
        } catch (error: any) {
            console.error(language === "pt" ? "Erro ao buscar projetos:" : "Error fetching projects:", error);
            message.error(language === "pt" ? `Erro ao buscar projetos: ${error.message || 'Tente novamente'}.` : `Error fetching projects: ${error.message || 'Try again.'}`);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        if (companyId) {
            fetchProjects();
        }
    }, [companyId]);

    const refreshTableData = async () => {
        if (companyId) {
            await fetchProjects();
        }
    };

    const onFinish = async (values: OtherProjectFormValues) => {
        setLoading(true);
        try {
            if (!companyId) {
                message.error(language === "pt" ? "ID da empresa não encontrado." : "Company ID not found.");
                setLoading(false);
                return;
            }
            const token = localStorage.getItem('user');
            if (!token) {
                message.error(language === "pt" ? "Token de autenticação não encontrado." : "Authentication token not found.");
                setLoading(false);
                return;
            }
            const projectData = { ...values, empresa_id: companyId };
            let response;
            if (editingProject) {
                response = await fetch(`${URL_BASE}/outros-projetos/${editingProject.id_projeto}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                    body: JSON.stringify(projectData),
                });
                setLoading(false);
            } else {
                response = await fetch(`${URL_BASE}/outros-projetos`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                    },
                    body: JSON.stringify(projectData),
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || (language === "pt" ? 'Erro ao cadastrar projetos' : 'Error registering projects'));
            }
            message.success(language === "pt" ? 'salvo com sucesso!' : 'saved successfully!');
            form.resetFields();
            await refreshTableData();
            setEditingProject(null);
            setShowUpdateButton(false);
        } catch (error: any) {
            console.error(language === "pt" ? 'Erro ao salvar projeto:' : 'Error saving project:', error);
            message.error(language === "pt" ? `Erro ao salvar projeto: ${error.message || 'Tente novamente.'}` : `Error saving project: ${error.message || 'Try again.'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        form.submit(); // Dispara o onFinish
    };

    const deleteProject = async (id: number) => {
        if (!id) {
            message.error(language === "pt" ? "Selecione um item para anular" : "Select an item to cancel");
            return;
        }
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/outros-projetos/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || (language === "pt" ? 'Erro ao excluir o projeto' : 'Error deleting the project'));
            }
            message.success(language === "pt" ? "Projeto excluído com sucesso!" : "Project deleted successfully!");
            await refreshTableData();
            form.resetFields();
            setEditingProject(null);
            setShowUpdateButton(false);
            setSelectedProject(null);
        } catch (error: any) {
            console.error(language === "pt" ? "Erro ao excluir o projeto:" : "Error deleting the project:", error);
            message.error(language === "pt" ? `Erro ao excluir o projeto: ${error.message || 'Tente novamente'}.` : `Error deleting the project: ${error.message || 'Try again.'}.`);
        } finally {
            setLoading(false);
        }
    };

    const handleMenuClick = ({ key }: any) => {
        if (key === "printCurrent") {
            if (!selectedProject) {
                message.warning(language === "pt" ? "Selecione um item" : "Select an item");
                return;
            }
            printClientData(projects, company, user);
        } else if (key === "printAll") {
            printFormData(selectedProject, company, user);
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

    const handleSearch = (value: string) => {
        const lowerCaseValue = value.trim().toLowerCase();
        if (value) {
            setFilteredData(
                projects.filter(
                    ({ descricao }) =>
                        descricao.toLowerCase().includes(lowerCaseValue)
                )
            );
        } else {
            setFilteredData(projects);
        }
    };

    const editProject = (record: any) => {
        setEditingProject(record);
        form.setFieldsValue(record);
        setSelectedProject(record);
        setShowUpdateButton(true);
    };

    const checkCodigoExists = (codigo: string) => {
        return projects.some((project) => project?.codigo === codigo);
    };

    const handleFormChange = (changedValues: any, allValues: any) => {
        if (changedValues.codigo) {
            const exists = checkCodigoExists(changedValues.codigo);
            setShowUpdateButton(exists); // Exibe o botão "Atualizar" se o código existir
        }
    };

    const selectedId = selectedProject?.id_projeto || 0;

    return (
        <ErpLayout>
            <GlobalForm>
                <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
                    {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
                        <div className='flex gap-5'>
                            <Card>
                                <div className='w-full flex justify-start gap-5'>
                                    <Button
                                        type="primary" icon={<FilePdfFilled />}
                                        onClick={() => {
                                            form.resetFields(); // Limpa os campos do formulário
                                            setEditingProject(null); // Limpa o Cliente em edição
                                            setShowUpdateButton(false); // Oculta o botão "Atualizar" e exibe "Salvar"
                                            setSelectedProject(null);
                                        }}
                                        style={{
                                            borderRadius: '6px',
                                            backgroundColor: themeToken?.colorPrimary,
                                            borderColor: themeToken?.colorPrimary,
                                        }}
                                        disabled={disableNew}
                                    >
                                        {language === "pt" ? "Novo" : "New"}
                                    </Button>
                                    {!showUpdateButton ? (
                                        <Button
                                            type="primary"
                                            icon={<SaveOutlined />}
                                            onClick={handleSave}
                                            style={{
                                                borderRadius: '6px',
                                                backgroundColor: themeToken?.colorPrimary,
                                                borderColor: themeToken?.colorPrimary,
                                            }}
                                            disabled={disableSave}
                                        >
                                            {language === "pt" ? "Guardar" : "Save"}
                                        </Button>
                                    ) : (
                                        <Button
                                            type="primary"
                                            icon={<EditOutlined />}
                                            onClick={handleSave}
                                            style={{
                                                borderRadius: '6px',
                                                backgroundColor: themeToken?.colorPrimary,
                                                borderColor: themeToken?.colorPrimary,
                                            }}
                                            disabled={disableUpdate}
                                        >
                                            {language === "pt" ? "Atualizar" : "Update"}
                                        </Button>
                                    )}
                                    <Button
                                        type="primary" icon={<CloseOutlined />}
                                        onClick={() => deleteProject(selectedId)}
                                        style={{
                                            borderRadius: '6px',
                                            backgroundColor: themeToken?.colorPrimary,
                                            borderColor: themeToken?.colorPrimary,
                                        }}
                                        disabled={disableCancel}
                                    >
                                        {language === "pt" ? "Anular" : "Cancel"}
                                    </Button>
                                    <Dropdown overlay={menu} trigger={["click"]}>
                                        <Button
                                            type="primary"
                                            style={{
                                                borderRadius: "6px",
                                                backgroundColor: themeToken?.colorPrimary,
                                                borderColor: themeToken?.colorPrimary,
                                            }}
                                            disabled={disablePrint}
                                        >
                                            <PrinterOutlined /> <div className=" hidden md:block">{language === "pt" ? "Imprimir" : "Print"}</div> <DownOutlined />
                                        </Button>
                                    </Dropdown>
                                </div>
                                <Divider />
                                <Spin spinning={loading} tip={language === "pt" ? "Carregando projetos..." : "Loading projects..."}>
                                    <Form
                                        form={form}
                                        name="other_projects_form"
                                        onFinish={onFinish}
                                        layout="vertical"
                                        requiredMark={false}
                                        onValuesChange={handleFormChange}
                                    >
                                        <Divider orientation="left" orientationMargin={0}>
                                            {language === "pt" ? "Dados do Projeto" : "Project Data"}
                                        </Divider>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Form.Item
                                                label="codigo"
                                                name="codigo"
                                                rules={[{ required: true, message: language === "pt" ? 'Por favor insira o código do projeto!' : 'Please enter the project code!' }]}
                                            >
                                                <Input placeholder={language === "pt" ? "Digite o código do projeto" : "Enter project code"} />
                                            </Form.Item>
                                            <Form.Item
                                                label={language === "pt" ? "Descrição" : "Description"}
                                                name="descricao"
                                                rules={[{ required: true, message: language === "pt" ? 'Por favor insira a descrição do projeto!' : 'Please enter the project description!' }]}
                                            >
                                                <Input placeholder={language === "pt" ? "Digite a descrição do projeto" : "Enter project description"} />
                                            </Form.Item>
                                        </div>
                                    </Form>
                                </Spin>
                            </Card>
                            <div className=" bg-slate-50 rounded-lg p-5">
                                <Space direction="vertical" size="large" className="w-full">
                                    {/* Campo de pesquisa */}
                                    <Input.Search
                                        placeholder={language === "pt" ? "Pesquise por descrição do projeto" : "Search by project description"}
                                        allowClear
                                        enterButton={language === "pt" ? "Pesquisar" : "Search"}
                                        size="large"
                                        onSearch={handleSearch}
                                        onChange={(e) => handleSearch(e.target.value)}
                                    />
                                    {/* Tabela */}
                                    {loading || fetching ? (
                                        <Spin tip={language === "pt" ? "Carregando projetos..." : "Loading projects..."} />
                                    ) : (
                                        <Table
                                            columns={[
                                                {
                                                    title: language === "pt" ? "Código do Projeto" : "Project Code",
                                                    dataIndex: "codigo",
                                                    key: "codigo",
                                                    render: (text) =>
                                                        text.length > 11 ? `${text.slice(0, 11)}...` : text,
                                                },
                                                {
                                                    title: language === "pt" ? "Descrição" : "Description",
                                                    dataIndex: "descricao",
                                                    key: "descricao",
                                                },
                                            ]}
                                            dataSource={filteredData}
                                            rowKey="id_projeto"
                                            pagination={{
                                                pageSize: 5,
                                                showSizeChanger: false,
                                                showQuickJumper: true,
                                            }}
                                            onRow={(record) => ({
                                                onClick: () => {
                                                    editProject(record);
                                                    setSelectedProject(record);
                                                },
                                            })}
                                        />
                                    )}
                                </Space>
                            </div>
                        </div>
                    )}
                </PermissionValidator>
            </GlobalForm>
        </ErpLayout>
    );
};

export default OtherProjectsForm;