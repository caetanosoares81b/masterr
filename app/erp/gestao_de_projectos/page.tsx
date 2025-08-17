"use client";

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Row, Col, Card, message, Spin, Table, Space, Divider, Menu, Dropdown, DatePicker } from 'antd';
import { jwtDecode } from 'jwt-decode';
import { GlobalForm } from '@/components/formBg';
import { useLanguage } from "@/app/context/LanguageContext";
import { useLogin } from "@/app/context/AuthContext";
import { theme } from 'antd';

const { Option } = Select;
const { TextArea } = Input;
import { BankOutlined, CloseOutlined, DeleteOutlined, DownOutlined, EditOutlined, FilePdfFilled, PlusOutlined, PrinterOutlined, SaveOutlined } from "@ant-design/icons";
import ErpLayout from '@/components/admin/erpl4tout';

import { decode } from 'jsonwebtoken';
import { Empresa } from '@/components/types/companyType';

import moment from 'moment';
import { ProjectData, ProjectFormValues } from './components/types';
import { printClientData, printFormData } from './components/print';
import PermissionValidator from '@/components/validator';

interface DecodedToken {
    empresa_id: any;
    plano: any;
    empresa: any;
    nome: string;
    id: string;
    permissions?: {
        projectos?: {
            create?: boolean;
            edit?: boolean;
            view?: boolean;
        };
    };
    isAdmin?: boolean;
}

interface ProjectBackendData {
    id: number;
    codigo: string;
    nome_projeto: string;
    data_inicio: string;
    data_previsao_conclusao: string;
    id_colaboradores: number | null;
    observacoes_projeto: string;
    localizacao: string;
    empresa_id: number;
    nome: string | null;
}

interface Colaborador {
    id: number;
    nome: string;
    genero: string | null;
    bi: string | null;
    provincia: string;
    distrito: string | null;
    bairro: string | null;
    numero: string | null;
    telefone1: string;
    telefone2: string | null;
    email: string;
    nuit: string | null;
    cargo: string | null;
    dataAdmissao: string | null;
    regimeTrabalho: string | null;
    localTrabalho: string | null;
    jornadaTrabalho: string | null;
    salario: string | null;
    supervisor: string | null;
    empresa_id: number;
    created_at: string;
    updated_at: string | null;
}

const Projectos: React.FC = () => {
    const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState<any>(null);
    const [nextCode, setNextCode] = useState<string>('');
    const [projects, setProjects] = useState<ProjectData[]>([]);
    const [filteredData, setFilteredData] = useState<ProjectData[]>([]);
    const [fetching, setFetching] = useState<boolean>(true);
    const [companyId, setCompanyId] = useState<any>();
    const [Colaboradores, setColaboradores] = useState<Colaborador[]>([]);
    const [editingProject, setEditingProject] = useState<any | null>(null);
    const [SelectedProject, setSelectedProject] = useState<ProjectData | null>(null);
    const [showUpdateButton, setShowUpdateButton] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [printData, setPrintData] = useState<ProjectData>();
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

            if (decodedUser.permissions?.projectos) {
                const { create, edit, view } = decodedUser.permissions.projectos;
                setPermissionCreate(!!create);
                setPermissionEdit(!!edit);
                setPermissionView(!!view);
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

    const loadColaboradores = async () => {
        if (!companyId) return;
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/colaboradores/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });
            if (!response.ok) throw new Error("Erro ao carregar os colaboradores");
            const data = await response.json();
            console.log("collaboradores response", data);
            setColaboradores(data.data);
        } catch (error) {
            console.error("Erro ao carregar os colaboradores:", error);
            message.error("Erro ao carregar os colaboradores.");
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        if (!companyId) return;

        try {
            setFetching(true);
            const token = localStorage.getItem("user");
            const response = await fetch(`${URL_BASE}/projetos/${companyId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Erro ao buscar projetos');
            }

            const data = await response.json();
            console.log(data);

            const mappedProjects: ProjectData[] = data.map((project: ProjectBackendData) => ({
                codigo: project.codigo,
                id_projeto: project.id,
                nome_projeto: project.nome_projeto,
                data_inicio: project.data_inicio ? moment(project.data_inicio).format("YYYY-MM-DD") : null,
                data_previsao_conclusao: project.data_previsao_conclusao ? moment(project.data_previsao_conclusao).format("YYYY-MM-DD") : null,
                data_conclusao: null,
                id_colaboradores: project.id_colaboradores,
                observacoes_projeto: project.observacoes_projeto,
                localizacao: project.localizacao,
                empresa_id: project.empresa_id,
                criado_em: null,
                atualizado_em: null,
                nome_colaborador: project.nome,
            }));
            setProjects(mappedProjects);
            setFilteredData(mappedProjects);
        } catch (error) {
            console.error('Erro ao buscar projetos:', error);
            message.error('Erro ao buscar projetos. Tente novamente.');
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        if (companyId) fetchProjects();
        loadColaboradores();
    }, [companyId]);

    const onFinish = async (values: ProjectFormValues) => {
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

            const formattedValues = {
                ...values,
                data_inicio: values.data_inicio ? moment(values.data_inicio).format('YYYY-MM-DD') : null,
                data_previsao_conclusao: values.data_previsao_conclusao ? moment(values.data_previsao_conclusao).format('YYYY-MM-DD') : null,
            };

            const projectData = { ...formattedValues, empresa_id: companyId };
            console.log(projectData);

            let response;

            if (editingProject) {
                // Atualizar projeto existente
                response = await fetch(`${URL_BASE}/projetos/${editingProject.id_projeto}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(projectData),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || (language === "pt" ? 'Erro ao atualizar o projeto.' : 'Error updating project.'));
                }

                message.success(language === "pt" ? 'Projeto atualizado com sucesso!' : 'Project updated successfully!');
            } else {
                // Criar um novo projeto
                response = await fetch(`${URL_BASE}/projetos`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(projectData),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || (language === "pt" ? 'Erro ao cadastrar o projeto.' : 'Error registering project.'));
                }

                message.success(language === "pt" ? 'Projeto cadastrado com sucesso!' : 'Project registered successfully!');
            }

            // Resetando o formulário e atualizando os dados
            form.resetFields();
            fetchProjects();
            setEditingProject(null);
            setShowUpdateButton(false);
        } catch (error) {
            console.error(language === "pt" ? 'Erro no processo do projeto:' : 'Error in project process:', error);

            message.error(
                language === "pt"
                    ? `Erro no processo do projeto: ${error instanceof Error ? error.message : 'Tente novamente.'}`
                    : `Error in project process: ${error instanceof Error ? error.message : 'Try again.'}`
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        form.submit(); // Dispara o onFinish
    };

    const deleteProject = async (id: number) => {
        setLoading(true);
        try {
            const response = await fetch(`${URL_BASE}/projetos/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("user") || ""}`,
                },
            });
            if (!response.ok) throw new Error(language === "pt" ? "Erro ao excluir o projeto" : "Error deleting the project");
            message.success(language === "pt" ? "Projeto excluído com sucesso!" : "Project deleted successfully!");
            fetchProjects();
        } catch (error) {
            console.error(language === "pt" ? "Erro ao excluir o projeto:" : "Error deleting the project:", error);
            message.error(language === "pt" ? "Erro ao excluir o projeto." : "Error deleting the project.");
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        // Lógica para imprimir
        console.log('Imprimir');
    };

    const handleNovo = () => {
        form.resetFields(); // Clear all form fields
        setEditingProject(null); // Reset editing state
        setShowUpdateButton(false); // Reset update button state
        setSelectedProject(null); // Clear selected project
    };

    console.log(SelectedProject);
    const handleMenuClick = ({ key }: any) => {
        if (key === "printCurrent") {
            if (!SelectedProject) {
                message.warning(language === "pt" ? "Selecione um item" : "Select an item");
                return;
            }
            printFormData(SelectedProject, company, user);
        } else if (key === "printAll") {
            printClientData(projects, company, user);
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

    // Função para manipular a pesquisa
    const handleSearch = (value: string) => {
        const lowerCaseValue = value.trim().toLowerCase();
        if (value) {
            setFilteredData(
                projects.filter(
                    ({ nome_projeto }) =>
                        nome_projeto.toLowerCase().includes(lowerCaseValue)
                )
            );
        } else {
            setFilteredData(projects);
        }
    };

    const editProject = (record: any) => {
        setEditingProject(record);
        form.setFieldsValue(record);
        setIsModalVisible(true);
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

    const selectedId = SelectedProject?.id_projeto || 0;

    return (
        <ErpLayout>
            <GlobalForm>
                <PermissionValidator permissions={{ create: permissionCreate, edit: permissionEdit, view: permissionView }}>
                    {({ disableNew, disableSave, disableUpdate, disableCancel, disablePrint }) => (
                        <div>
                            <Card>
                                <div className='w-full flex justify-start gap-5'>
                                    <Button
                                        type="primary" icon={<FilePdfFilled />}
                                        onClick={handleNovo}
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
                                                backgroundColor: '#1890ff',
                                                borderColor: '#1890ff',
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
                                                backgroundColor: '#1890ff',
                                                borderColor: '#1890ff',
                                            }}
                                            disabled={disableUpdate}
                                        >
                                            {language === "pt" ? "Atualizar" : "Update"}
                                        </Button>
                                    )}
                                    <Button
                                        type="primary" icon={<CloseOutlined />}
                                        onClick={() => deleteProject(selectedId)}
                                        style={{ borderRadius: '6px', backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                        disabled={disableCancel}
                                    >
                                        {language === "pt" ? "Anular" : "Cancel"}
                                    </Button>
                                    <Dropdown overlay={menu} trigger={["click"]}>
                                        <Button
                                            type="primary"
                                            style={{
                                                borderRadius: "6px",
                                                backgroundColor: "#1890ff",
                                                borderColor: "#1890ff",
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
                                        name="projetos_form"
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
                                                label="Codigo"
                                                name="codigo"
                                                rules={[{ required: true, message: language === "pt" ? 'Por favor insira o codigo do projeto!' : 'Please enter the project name!' }]}
                                            >
                                                <Input placeholder={language === "pt" ? "Digite o código do projeto" : "Enter project code"} />
                                            </Form.Item>
                                            <Form.Item
                                                label={language === "pt" ? "Nome do Projeto" : "Project Name"}
                                                name="nome_projeto"
                                                rules={[{ required: true, message: language === "pt" ? 'Por favor insira o nome do projeto!' : 'Please enter the project code!' }]}
                                            >
                                                <Input placeholder={language === "pt" ? "Digite o nome do projeto" : "Enter project name"} />
                                            </Form.Item>
                                        </div>
                                        <div className="grid grid-cols-3 gap-3">
                                            <Form.Item
                                                label={language === "pt" ? "Data de Início" : "Start Date"}
                                                name="data_inicio"
                                                rules={[{ required: true, message: language === "pt" ? 'Por favor selecione a data de início!' : 'Please select the start date!' }]}
                                            >
                                                <Input type='date' placeholder={language === "pt" ? "Digite a data de início" : "Enter start date"} />
                                            </Form.Item>
                                            <Form.Item
                                                label={language === "pt" ? "conclusão" : "expected"}
                                                name="data_previsao_conclusao"
                                            >
                                                <Input type='date' placeholder={language === "pt" ? "Digite a data prevista de conclusão" : "Enter expected completion date"} />
                                            </Form.Item>
                                            <Form.Item
                                                label={language === "pt" ? "Colaborador" : "Responsible"}
                                                name="id_colaboradores"
                                            >
                                                <Select placeholder={language === "pt" ? "Selecione o colaborador responsável" : "Select responsible collaborator"}
                                                    showSearch
                                                    filterOption={(input: any, option: any) =>
                                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                                    }
                                                >
                                                    {Colaboradores.map((colaborador: any) => (
                                                        <Option key={colaborador.id} value={colaborador.id} label={colaborador.nome}>
                                                            {colaborador.nome}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        </div>
                                        <Divider orientation="left" orientationMargin={0}>
                                            {language === "pt" ? "Observações" : "Observations"}
                                        </Divider>
                                        <Row gutter={16}>
                                            <Col span={12}>
                                                <Form.Item label={language === "pt" ? "Observações" : "Observations"} name="observacoes_projeto">
                                                    <TextArea rows={4} placeholder={language === "pt" ? "Digite as observações do projeto" : "Enter project observations"} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item label={language === "pt" ? "Localização" : "Location"} name="localizacao">
                                                    <Input placeholder={language === "pt" ? "Digite a localização do projeto" : "Enter project location"} />
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    </Form>
                                </Spin>
                            </Card>
                        </div>
                    )}
                </PermissionValidator>
                <div className=" bg-slate-50 rounded-lg p-5">
                    <Space direction="vertical" size="large" className="w-full">
                        {/* Campo de pesquisa */}
                        <Input.Search
                            placeholder={language === "pt" ? "Pesquise por nome do projeto" : "Search by project name"}
                            allowClear
                            enterButton={language === "pt" ? "Pesquisar" : "Search"}
                            size="large"
                            onSearch={handleSearch}
                            onChange={(e) => handleSearch(e.target.value)}
                        />

                        {/* Tabela */}
                        {loading ? (
                            <Spin tip={language === "pt" ? "Carregando projetos..." : "Loading projects..."} />
                        ) : (
                            <Table
                                columns={[
                                    {
                                        title: language === "pt" ? "Codigo" : "Code",
                                        dataIndex: "codigo",
                                        key: "codigo",
                                        render: (text) =>
                                            text.length > 11 ? `${text.slice(0, 11)}...` : text,
                                    },
                                    {
                                        title: language === "pt" ? "Nome" : "Name",
                                        dataIndex: "nome_projeto",
                                        key: "nome_projeto",
                                        render: (text) =>
                                            text.length > 11 ? `${text.slice(0, 11)}...` : text,
                                    },
                                    {
                                        title: language === "pt" ? "Início" : "Start",
                                        dataIndex: "data_inicio",
                                        key: "data_inicio",
                                        render: (text) => text ? moment(text).format("DD/MM/YYYY") : null,
                                    },
                                    {
                                        title: language === "pt" ? "Colaborador" : "Collaborator",
                                        dataIndex: "nome_colaborador",
                                        key: "nome_colaborador",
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
                                        setShowUpdateButton(true);

                                        setSelectedProject(record);
                                    },
                                })}
                            />
                        )}
                    </Space>
                </div>
            </GlobalForm>
        </ErpLayout>
    );
};

export default Projectos;