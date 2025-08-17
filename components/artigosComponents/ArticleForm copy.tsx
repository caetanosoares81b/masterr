/** @format */

"use client";

import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Checkbox,
  Select,
  Upload,
  DatePicker,
  InputNumber,
  Row,
  Col,
  message,
  AutoComplete,
  Space,
  Table,
} from "antd";
import {
  CloseOutlined,
  DeleteOutlined,
  FilePdfFilled,
  PrinterOutlined,
  SaveOutlined,
  SearchOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import type { UploadProps } from "antd/es/upload/interface";
import type { RcFile } from "antd/es/upload/interface";
import { CheckboxChangeEvent } from "antd/es/checkbox";
import { jwtDecode } from "jwt-decode";
import { GlobalForm } from "../formBg";

const { Option } = Select;

interface Article {
  codigo: string;
  descricao: string;
  preco_venda: number;
  preco_compra: number;
  tipo_artigo: string;
  codigo_armazem: string;
  medida: string;
  codigo_familia: string;
  codigo_subfamilia: string;
  estoque_minimo: number;
  estoque_maximo: number;
  estoque_reposicao: number;
  id_usuario: number;
  idfamilia: number;
  idarmazem: number;
  idsubfamilia: number;
  data_lote?: Date;
  descricao_lote?: string;
  foto?: string;
  composedArticles?: ComposedArticle[];
  barcodes?: string[];
  fornecedorCodes?: string[];
}

interface ComposedArticle {
  code: string;
  description: string;
  quantity: number;
}

interface DecodedToken {
  id: string;
}

interface Family {
  id: number;
  codigo: string;
  familia: string;
}

interface Subfamily {
  id: number;
  codigo: string;
  name: string;
  familyCode: string;
}

interface Warehouse {
  id: number;
  codigo: string;
  descricao: string;
}

const ArticleForm: React.FC = () => {
  const [form] = Form.useForm();
  const [isLotActive, setIsLotActive] = useState(false);
  const [isPhotoEnabled, setIsPhotoEnabled] = useState(false);
  const [isComposedType, setIsComposedType] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [articles, setArticles] = useState<Article[]>([]);
  const [composedArticles, setComposedArticles] = useState<ComposedArticle[]>(
    []
  );
  const [isBarcodeEnabled, setIsBarcodeEnabled] = useState(false);
  const [isBarcodeFornecedor, setIsBarcodeFornecedor] = useState(false);
  const [barcodes, setBarcodes] = useState<string[]>([]);
  const [fornecedorCodes, setFornecedorCodes] = useState<string[]>([]);
  const [measure, setMeasure] = useState<string | undefined>(undefined);
  const [families, setFamilies] = useState<Family[]>([]);
  const [subfamilies, setSubfamilies] = useState<Subfamily[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string | undefined>(
    undefined
  );
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [selected, setSelected] = useState<boolean>(false);
  const [nextCode, setNextCode] = useState<string>(""); // Estado para armazenar o próximo código
  const [codigoAtual, setCodigoAtual] = useState<string>("");

  // Estados para armazenar IDs das seleções
  const [idfamilia, setIdfamilia] = useState<number | null>(null);
  const [idarmazem, setIdarmazem] = useState<number | null>(null);
  const [idsubfamilia, setIdsubfamilia] = useState<number | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
  // Buscar userId a partir do token
  useEffect(() => {
    const token = localStorage.getItem("token");
    console.log("Token:", token);
    if (!token) {
      console.error("Token não encontrado no localStorage.");
      return;
    }

    try {
      const decoded = jwtDecode<DecodedToken>(token);
      console.log("Decoded Token:", decoded);
      if (decoded && decoded.id) {
        const parsedId = Number(decoded.id);
        console.log("Parsed User ID:", parsedId);
        setUserId(parsedId); // Assegure que 'id' é numérico
      } else {
        console.error("O token JWT não contém um user_id válido.");
      }
    } catch (error) {
      console.error("Erro ao decodificar o token JWT:", error);
    }
    if (codigoAtual === selectedArticle?.codigo) {
      console.log("com___" + codigoAtual, selectedArticle?.codigo);
      setSelected(true);
    } else {
      console.log("com___LS" + codigoAtual, selectedArticle?.codigo);
      setSelected(false);
    }
  }, []);

  // Função para buscar o próximo código de artigo
  const fetchNextCode = async () => {
    if (!userId) return;

    try {
      const response = await fetch(`${URL_BASE}/next-code`, {
        // URL corrigida
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      console.log("Response Status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("Dados recebidos:", data);
        setNextCode(data.nextCode);
        form.setFieldsValue({ codigo: data.nextCode }); // Preenche o campo 'codigo' no formulário
        console.log("Código setado no formulário:", data.nextCode);
      } else {
        const errorData = await response.json();
        console.error("Erro na resposta do servidor:", errorData);
        throw new Error("Erro ao obter o próximo código de artigo.");
      }
    } catch (error: any) {
      console.error("Erro ao obter o próximo código:", error);
      message.error("Erro ao obter o próximo código de artigo.");
    }
  };

  const handleEdit = (article: Article) => {
    setSelectedArticle(article);
    form.setFieldsValue(article);
  };

  // Buscar o próximo código de artigo quando o userId estiver disponível
  useEffect(() => {
    if (userId) {
      fetchNextCode();
    }
  }, [userId, form]);

  // Buscar subfamílias do backend com base no código da família selecionada
  const fetchSubfamilies = async (codigo_familia: string) => {
    // Recebe o código da família como parâmetro
    if (!userId) return;

    try {
      const response = await fetch(
        `${URL_BASE}/subfamilias/familia/${codigo_familia}`,
        {
          // Endpoint corrigido
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        }
      );
      if (response.ok) {
        const data: Subfamily[] = await response.json();
        console.log("Subfamílias recebidas:", data);
        setSubfamilies(data);
      } else {
        if (response.status === 404) {
          setSubfamilies([]);
          message.warning("Nenhuma subfamília encontrada para esta família.");
        } else {
          throw new Error("Erro ao carregar as subfamílias");
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error("Erro ao carregar as subfamílias");
    }
  };

  // Buscar famílias do backend
  const fetchFamilies = async () => {
    if (!userId) return;
    console.log(userId + "oppijooioj");
    try {
      const response = await fetch(`${URL_BASE}/familias/user/${userId}`, {
        // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      if (response.ok) {
        const data: Family[] = await response.json();
        console.log("Famílias recebidas:", data);
        setFamilies(data);
      } else {
        throw new Error("Erro ao carregar as famílias");
      }
    } catch (error: any) {
      console.error(error);
      message.error("Erro ao carregar as famílias");
    }
  };

  // Buscar armazéns do backend
  const fetchWarehouses = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${URL_BASE}/armazens/user/${userId}`, {
        // Endpoint corrigido
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      if (response.ok) {
        const data: Warehouse[] = await response.json();
        console.log("Armazéns recebidos:", data);
        setWarehouses(data);
      } else {
        throw new Error("Erro ao carregar os armazéns");
      }
    } catch (error: any) {
      console.error(error);
      message.error("Erro ao carregar os armazéns");
    }
  };

  // Buscar famílias e armazéns quando o userId estiver disponível
  useEffect(() => {
    if (userId) {
      fetchFamilies();
      fetchWarehouses();
    }
  }, [userId]);

  // Buscar artigos existentes do backend
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch(`${URL_BASE}/artigos`, {
          // Endpoint corrigido
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });
        if (response.ok) {
          const data: Article[] = await response.json();
          console.log("Artigos recebidos:", data);
          setArticles(data);
        } else {
          throw new Error("Erro ao carregar os artigos");
        }
      } catch (error: any) {
        console.error(error);
        message.error("Erro ao carregar os artigos");
      }
    };
    fetchArticles();
  }, []);

  // Manejo da seleção de família para buscar subfamílias correspondentes
  const handleFamilyChange = (value: string) => {
    setSelectedFamily(value);
    const selectedFamilyObj = families.find(
      (family) => family.codigo === value
    );
    if (selectedFamilyObj) {
      setIdfamilia(selectedFamilyObj.id);
      fetchSubfamilies(value); // Chama fetchSubfamilies com o código da família
      form.setFieldsValue({ codigo_subfamilia: undefined }); // Limpa a subfamília selecionada
      setIdsubfamilia(null); // Reseta o ID da subfamília
    }
  };

  // Manejo da seleção de armazém
  const handleWarehouseChange = (value: string) => {
    const selectedWarehouse = warehouses.find((wh) => wh.codigo === value);
    if (selectedWarehouse) {
      setIdarmazem(selectedWarehouse.id);
    } else {
      setIdarmazem(null);
    }
  };

  // Manejo da seleção de subfamília
  const handleSubfamilyChange = (value: string) => {
    const selectedSubfamily = subfamilies.find(
      (subfam) => subfam.codigo === value
    );
    if (selectedSubfamily) {
      setIdsubfamilia(selectedSubfamily.id);
    } else {
      setIdsubfamilia(null);
    }
  };

  // Manejo de toggles para barcodes e fornecedor codes
  const handleBarcodeToggle = (e: CheckboxChangeEvent) => {
    setIsBarcodeEnabled(e.target.checked);
  };
  const handleFornecedorToggle = (e: CheckboxChangeEvent) => {
    setIsBarcodeFornecedor(e.target.checked);
  };

  // Manejo das mudanças nos campos de barcode e fornecedor
  const handleBarcodeChange =
    (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const newBarcodes = [...barcodes];
      newBarcodes[index] = event.target.value;
      setBarcodes(newBarcodes);
    };
  const handleFornecedorChange =
    (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const newFornecedor = [...fornecedorCodes];
      newFornecedor[index] = event.target.value;
      setFornecedorCodes(newFornecedor);
    };
  const handleAddBarcode = () => {
    setBarcodes([...barcodes, ""]);
  };
  const handleAddFornecedor = () => {
    setFornecedorCodes([...fornecedorCodes, ""]);
  };

  // Remoção de barcodes e fornecedor codes
  const handleRemoveBarcode = (index: number) => {
    setBarcodes(barcodes.filter((_, i) => i !== index));
  };
  const handleRemoveFornecedor = (index: number) => {
    setFornecedorCodes(fornecedorCodes.filter((_, i) => i !== index));
  };

  // Manejo dos toggles para lote e foto
  const handleLotChange = (e: CheckboxChangeEvent) => {
    setIsLotActive(e.target.checked);
  };

  const handlePhotoChange = (e: CheckboxChangeEvent) => {
    setIsPhotoEnabled(e.target.checked);
  };

  // Manejo da mudança no tipo de artigo
  const handleArticleTypeChange = (value: string) => {
    setIsComposedType(value === "composto");
  };

  // Configurações para o componente Upload
  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isValidFileType =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!isValidFileType) {
        message.error("Apenas arquivos JPG/PNG são aceitos!");
      }
      const isSmallerThan2MB = file.size / 1024 / 1024 < 2;
      if (!isSmallerThan2MB) {
        message.error("A imagem deve ser menor que 2MB!");
      }
      return isValidFileType && isSmallerThan2MB ? false : Upload.LIST_IGNORE;
    },
    onRemove: () => {
      message.success("Arquivo removido!");
    },
    customRequest: ({ file, onSuccess, onError }: any) => {
      const rcFile = file as RcFile;
      setTimeout(() => {
        if (rcFile) {
          onSuccess({}, rcFile);
        } else {
          onError(new Error("Falha no upload"));
        }
      }, 1000);
    },
  };

  // Submissão do formulário
  const onFinish = async (values: any) => {
    if (!userId) {
      message.error("Erro de autenticação. Por favor, faça login novamente.");
      return;
    }
    if (!idfamilia || !idarmazem || !idsubfamilia) {
      message.error("Selecione uma família, armazém e subfamília válidos.");
      return;
    }
    setIsSubmitting(true);
    const newArticle: Article = {
      codigo: values.codigo,
      descricao: values.descricao,
      preco_venda: values.preco_venda,
      preco_compra: values.preco_compra,
      tipo_artigo: values.tipo_artigo,
      codigo_armazem: values.codigo_armazem,
      medida: values.medida,
      codigo_familia: values.codigo_familia,
      codigo_subfamilia: values.codigo_subfamilia,
      estoque_minimo: values.estoque_minimo,
      estoque_maximo: values.estoque_maximo,
      estoque_reposicao: values.estoque_reposicao,
      id_usuario: userId, // Corrigido para usar o estado userId
      idfamilia: idfamilia,
      idarmazem: idarmazem,
      idsubfamilia: idsubfamilia,
      data_lote: isLotActive ? values.data_lote : undefined,
      descricao_lote: isLotActive ? values.descricao_lote : undefined,
      foto: isPhotoEnabled ? values.foto?.fileList[0]?.url || "" : "",
      composedArticles: isComposedType ? composedArticles : undefined,
      barcodes: isBarcodeEnabled ? barcodes : undefined,
      fornecedorCodes: isBarcodeFornecedor ? fornecedorCodes : undefined,
    };
    try {
      const response = await fetch("http://localhost:3001/artigos", {
        // Endpoint corrigido
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(newArticle),
      });
      console.log("Resposta do servidor:", response);
      if (response.ok) {
        const responseData = await response.json();
        message.success(
          `Artigo salvo com sucesso! Código: ${responseData.codigo}`
        );
        form.resetFields();
        setComposedArticles([]);
        setBarcodes([]);
        setFornecedorCodes([]);
        // Resetar os IDs
        setIdfamilia(null);
        setIdarmazem(null);
        setIdsubfamilia(null);
        // Buscar o próximo código novamente
        fetchNextCode();
      } else {
        const errorData = await response.json();
        console.error("Erro na resposta do servidor:", errorData);
        throw new Error(errorData.message || "Erro ao salvar o artigo.");
      }
    } catch (error: any) {
      console.log(error);
      console.error("Erro ao salvar o artigo:", error);
      message.error(`Erro ao salvar o artigo: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Manejo das mudanças nos artigos compostos
  const handleComposedArticleChange = (
    index: number,
    field: keyof ComposedArticle,
    value: any
  ) => {
    const newComposedArticles = [...composedArticles];
    newComposedArticles[index] = {
      ...newComposedArticles[index],
      [field]: field === "quantity" ? Number(value) : value,
    };
    setComposedArticles(newComposedArticles);
  };

  const handleAddComposedArticle = () => {
    setComposedArticles([
      ...composedArticles,
      { code: "", description: "", quantity: 0 },
    ]);
  };

  const handleRemoveComposedArticle = (index: number) => {
    setComposedArticles(composedArticles.filter((_, i) => i !== index));
  };

  const columns = [
    {
      title: "Código",
      dataIndex: "codigo",
      key: "codigo",
    },
    {
      title: "Descrição",
      dataIndex: "descricao",
      key: "descricao",
      render: (text: string) =>
        text && text.length > 20 ? `${text.substring(0, 20)}...` : text,
    },
  ];
  return (
    <GlobalForm>
      <div className=" rounded-lg bg-gray-50 p-5 w-full flex">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          style={{ margin: "auto", width: "" }}
        >
          <div className="w-full flex justify-start gap-5">
            <Form.Item>
              <Button
                type="primary"
                icon={<FilePdfFilled />}
                htmlType="submit"
                loading={isSubmitting}
                style={{
                  borderRadius: "6px",
                  backgroundColor: "#1890ff",
                  borderColor: "#1890ff",
                }}
              >
                Novo
              </Button>
            </Form.Item>

            {!selected ? (
              <Button
                type="primary"
                icon={<SaveOutlined />}
                htmlType="submit"
                loading={isSubmitting}
                style={{
                  borderRadius: "6px",
                  backgroundColor: "#1890ff",
                  borderColor: "#1890ff",
                }}
              >
                {isSubmitting ? "Guardando..." : "Guardar"}
              </Button>
            ) : (
              <Form.Item>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  htmlType="submit"
                  loading={isSubmitting}
                  style={{
                    borderRadius: "6px",
                    backgroundColor: "#1890ff",
                    borderColor: "#1890ff",
                  }}
                >
                  {isSubmitting ? "actualizando" : "actualizar"}
                </Button>
              </Form.Item>
            )}
            <Form.Item>
              <Button
                type="primary"
                icon={<CloseOutlined />}
                htmlType="submit"
                loading={isSubmitting}
                style={{
                  borderRadius: "6px",
                  backgroundColor: "#1890ff",
                  borderColor: "#1890ff",
                }}
              >
                Anular
              </Button>
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                icon={<PrinterOutlined />}
                htmlType="submit"
                loading={isSubmitting}
                style={{
                  borderRadius: "6px",
                  backgroundColor: "#1890ff",
                  borderColor: "#1890ff",
                }}
              >
                Imprimir
              </Button>
            </Form.Item>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <Form.Item label="Código" name="codigo">
              <Input
                placeholder="Código será gerado automaticamente"
                maxLength={9}
                style={{ borderRadius: "6px" }}
                onChange={(e) => setCodigoAtual(e.target.value)}
              />
            </Form.Item>

            <Form.Item
              label="Descrição"
              name="descricao"
              rules={[
                { required: true, message: "Por favor, insira a descrição!" },
              ]}
            >
              <Input
                placeholder="Digite a descrição"
                style={{ borderRadius: "6px" }}
                width={25}
              />
            </Form.Item>

            <Form.Item label="Preço de venda" name="preco_venda">
              <InputNumber
                min={0}
                step={0.01}
                style={{ width: "100%", borderRadius: "6px" }}
                placeholder="0.00"
              />
            </Form.Item>

            <Form.Item label="Preço de compra" name="preco_compra">
              <InputNumber
                min={0}
                step={0.01}
                style={{ width: "100%", borderRadius: "6px" }}
                placeholder="0.00"
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-5 gap-3">
            <Form.Item
              label="Tipo de artigo"
              name="tipo_artigo"
              rules={[
                {
                  required: true,
                  message: "Por favor, selecione o tipo de artigo!",
                },
              ]}
            >
              <Select
                placeholder="Selecione o tipo de artigo"
                onChange={handleArticleTypeChange}
                style={{ borderRadius: "6px" }}
              >
                <Option value="simples">Simples</Option>
                <Option value="composto">Composto</Option>
                <Option value="servico">Serviço</Option>
                <Option value="despesa">Despesa</Option>
              </Select>
            </Form.Item>

            <Form.Item label="Armazém" name="codigo_armazem">
              <Select
                placeholder="Selecione o armazém"
                onChange={handleWarehouseChange}
                style={{ borderRadius: "6px" }}
              >
                {warehouses.map((warehouse) => (
                  <Option key={warehouse.codigo} value={warehouse.codigo}>
                    {warehouse.descricao}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item label="Medida" name="medida">
              <Select
                placeholder="Selecione a medida"
                onChange={setMeasure}
                style={{ borderRadius: "6px" }}
              >
                <Option value="unidade">Unidade</Option>
                <Option value="kilo">Kilo</Option>
                <Option value="pacote">Pacote</Option>
                <Option value="litro">Litro</Option>
              </Select>
            </Form.Item>

            <Form.Item label="Família" name="codigo_familia">
              <Select
                placeholder="Selecione a família"
                onChange={handleFamilyChange}
                style={{ borderRadius: "6px" }}
              >
                {families.map((family) => (
                  <Option key={family.codigo} value={family.codigo}>
                    {family.familia}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item label="Subfamília" name="codigo_subfamilia">
              <Select
                placeholder="Selecione a subfamília"
                disabled={!selectedFamily}
                onChange={handleSubfamilyChange}
                style={{ borderRadius: "6px" }}
              >
                {subfamilies.map((subfamily) => (
                  <Option key={subfamily.codigo} value={subfamily.codigo}>
                    {subfamily.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          {isComposedType && (
            <>
              {composedArticles.map((article, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center w-full gap-3"
                >
                  <div className="w-[98%] grid grid-cols-3 gap-3">
                    <div>
                      <Form.Item label="Código" style={{ marginBottom: 0 }}>
                        <AutoComplete
                          options={articles.map((a) => ({
                            value: a.codigo,
                            label: a.descricao,
                          }))}
                          placeholder="Digite o código"
                          value={article.code}
                          onChange={(code) =>
                            handleComposedArticleChange(index, "code", code)
                          }
                          style={{ borderRadius: "6px" }}
                        />
                      </Form.Item>
                    </div>
                    <div>
                      <Form.Item label="Descrição" style={{ marginBottom: 0 }}>
                        <Input
                          value={article.description}
                          readOnly
                          style={{ borderRadius: "6px" }}
                        />
                      </Form.Item>
                    </div>
                    <div>
                      <Form.Item label="Quantidade" style={{ marginBottom: 0 }}>
                        <InputNumber
                          min={0}
                          value={article.quantity}
                          onChange={(value) =>
                            handleComposedArticleChange(
                              index,
                              "quantity",
                              value
                            )
                          }
                          style={{ width: "100%", borderRadius: "6px" }}
                        />
                      </Form.Item>
                    </div>
                  </div>
                  <Button
                    icon={<DeleteOutlined />}
                    onClick={() => handleRemoveComposedArticle(index)}
                  />
                </div>
              ))}
              <Button
                type="dashed"
                onClick={handleAddComposedArticle}
                style={{
                  width: "100%",
                  marginBottom: "16px",
                  borderRadius: "6px",
                  marginTop: "10px",
                  borderColor: "#d9d9d9",
                }}
              >
                Adicionar Artigo Composto
              </Button>
            </>
          )}

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Form.Item label="Estoque mínimo" name="estoque_minimo">
                <InputNumber
                  min={0}
                  style={{ width: "100%", borderRadius: "6px" }}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item label="Estoque máximo" name="estoque_maximo">
                <InputNumber
                  min={0}
                  style={{ width: "100%", borderRadius: "6px" }}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item label="Estoque reposição" name="estoque_reposicao">
                <InputNumber
                  min={0}
                  style={{ width: "100%", borderRadius: "6px" }}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="flex flex-wrap gap-4 mb-4">
            <Form.Item name="activateLot" valuePropName="checked">
              <Checkbox onChange={handleLotChange}>Ativar lote</Checkbox>
            </Form.Item>
            <Form.Item name="cancelArticle" valuePropName="checked">
              <Checkbox>Anular artigo</Checkbox>
            </Form.Item>
            <Form.Item name="enablePhoto" valuePropName="checked">
              <Checkbox onChange={handlePhotoChange}>
                Incluir foto do artigo
              </Checkbox>
            </Form.Item>
            <Form.Item>
              <Checkbox onChange={handleBarcodeToggle}>
                Ativar códigos de barras
              </Checkbox>
            </Form.Item>
            <Form.Item>
              <Checkbox onChange={handleFornecedorToggle}>
                Código do Fornecedor
              </Checkbox>
            </Form.Item>
          </div>

          {isPhotoEnabled && (
            <Form.Item label="Foto do artigo" name="foto">
              <Upload
                {...uploadProps}
                listType="picture"
                style={{ borderRadius: "6px" }}
              >
                <Button
                  icon={<UploadOutlined />}
                  style={{ borderRadius: "6px" }}
                >
                  Upload
                </Button>
              </Upload>
            </Form.Item>
          )}

          {isLotActive && (
            <div
              className="grid grid-cols-2 gap-5"
              style={{
                padding: "16px",
                borderRadius: "6px",
                background: "#f5f5f5",
              }}
            >
              <Form.Item label="Data do lote" name="data_lote">
                <DatePicker
                  style={{ width: "100%", borderRadius: "6px" }}
                  placeholder="Selecione a data do lote"
                />
              </Form.Item>

              <Form.Item label="Descrição do lote" name="descricao_lote">
                <Input
                  placeholder="Digite a descrição do lote"
                  style={{ borderRadius: "6px" }}
                />
              </Form.Item>
            </div>
          )}

{isLotActive && (
            <div
              className="grid grid-cols-2 gap-5"
              style={{
                padding: "16px",
                borderRadius: "6px",
                background: "#f5f5f5",
              }}
            >
              <Form.Item label="Data do lote" name="data_lote">
                <DatePicker
                  style={{ width: "100%", borderRadius: "6px" }}
                  placeholder="Selecione a data do lote"
                />
              </Form.Item>

              <Form.Item label="Descrição do lote" name="descricao_lote">
                <Input
                  placeholder="Digite a descrição do lote"
                  style={{ borderRadius: "6px" }}
                />
              </Form.Item>
            </div>
          )}


          {isBarcodeFornecedor && (
            <>
              <div className="grid grid-cols-5 gap-5 mb-5">
                {fornecedorCodes.map((code, index) => (
                  <div key={index} className="flex">
                    <Form.Item style={{ flex: 1, margin: 0 }}>
                      <Input
                        value={code}
                        onChange={handleFornecedorChange(index)}
                        placeholder="Código do fornecedor"
                        maxLength={6}
                        style={{ width: 160 }}
                      />
                    </Form.Item>
                    <Button
                      type="link"
                      onClick={() => handleRemoveFornecedor(index)}
                    >
                      <DeleteOutlined />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                type="dashed"
                onClick={handleAddFornecedor}
                style={{ width: "100%", marginBottom: "16px" }}
              >
                Adicionar Código do Fornecedor
              </Button>
            </>
          )}
        </Form>
      </div>
      <div className=" bg-gray-50 rounded-lg p-5 ">
        <Form form={form} layout="inline" style={{ marginBottom: "20px" }}>
          <Form.Item>
            <Input
              placeholder="Pesquisar Código ou Nome..."
              style={{ width: "300px" }}
              prefix={<SearchOutlined />}
            />
          </Form.Item>
        </Form>
        <Table
          style={{ zIndex: 0 }}
          columns={columns}
          dataSource={articles}
          rowKey="codigo"
          pagination={{ pageSize: 10 }}
          onRow={(record) => ({
            onClick: () => handleEdit(record), // Preenche o formulário ao clicar na linha
          })}
        />
      </div>
    </GlobalForm>
  );
};

export default ArticleForm;
