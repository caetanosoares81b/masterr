"use client";
import AdminLayout from '@/components/admin/layout';
import { Typography, Form, Input, Button, notification, Collapse, Row, Col, Upload, Select, DatePicker, Spin } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const { Title } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

const ConfiguracoesEmpresa = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [local, setLocal] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();
 const onFinish = (values: any) => {
    setLoading(true);
    console.log('Valores recebidos:', values);
    // Simulação de chamada API ou lógica para atualizar as configurações da empresa
    setTimeout(() => {
      notification.success({ message: 'Configurações da empresa atualizadas com sucesso!' });
      setLoading(false);
    }, 2000);
  };
  useEffect(() => {
    // Simule um carregamento de dados
    setTimeout(() => {
      setLoading(false);
    }, 2000); // Ajuste o tempo conforme necessário
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }



  return (
    <AdminLayout>
      <div style={{ padding: '24px', background: '#fff', minHeight: '100vh' }}>
        <Title level={3}>Configurações da Empresa</Title>
        
        <Form form={form} onFinish={onFinish} layout="vertical">

          <Collapse defaultActiveKey={['1']} expandIconPosition="right">
            
            {/* Seção: Informações da Empresa */}
            <Panel header="Informações da Empresa" key="1">
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="nomeEmpresa"
                    label="Nome da Empresa"
                    rules={[{ required: true, message: 'Por favor, insira o nome da empresa!' }]}
                  >
                    <Input placeholder="Digite o nome da empresa" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enderecoEmpresa"
                    label="Endereço da Empresa"
                    rules={[{ required: true, message: 'Por favor, insira o endereço da empresa!' }]}
                  >
                    <Input placeholder="Digite o endereço da empresa" />
                  </Form.Item>
                </Col>
              </Row>
            </Panel>

            {/* Seção: Informações de Contato */}
            <Panel header="Informações de Contato" key="2">
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="emailContato"
                    label="Email de Contato"
                    rules={[{ type: 'email', message: 'Por favor, insira um email válido!' }]}
                  >
                    <Input placeholder="Digite o email de contato" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="telefoneContato"
                    label="Telefone de Contato"
                    rules={[{ required: true, message: 'Por favor, insira o telefone de contato!' }]}
                  >
                    <Input placeholder="Digite o telefone de contato" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="website"
                    label="Website"
                    rules={[{ type: 'url', message: 'Por favor, insira uma URL válida!' }]}
                  >
                    <Input placeholder="Digite o site da empresa" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="fax"
                    label="Fax"
                  >
                    <Input placeholder="Digite o número de fax" />
                  </Form.Item>
                </Col>
              </Row>
            </Panel>

            {/* Seção: Detalhes Fiscais */}
            <Panel header="Detalhes Fiscais" key="3">
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="nif"
                    label="NIF (Número de Identificação Fiscal)"
                    rules={[{ required: true, message: 'Por favor, insira o NIF!' }]}
                  >
                    <Input placeholder="Digite o NIF" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="regimeTributario"
                    label="Regime Tributário"
                    rules={[{ required: true, message: 'Por favor, selecione o regime tributário!' }]}
                  >
                    <Select placeholder="Selecione o Regime Tributário">
                      <Option value="simplificado">Simplificado</Option>
                      <Option value="normal">Normal</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Panel>

            {/* Seção: Detalhes Bancários */}
            <Panel header="Detalhes Bancários" key="4">
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="banco"
                    label="Banco"
                    rules={[{ required: true, message: 'Por favor, insira o nome do banco!' }]}
                  >
                    <Input placeholder="Digite o nome do banco" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="numeroConta"
                    label="Número da Conta"
                    rules={[{ required: true, message: 'Por favor, insira o número da conta!' }]}
                  >
                    <Input placeholder="Digite o número da conta" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="iban"
                    label="IBAN"
                    rules={[{ required: true, message: 'Por favor, insira o IBAN!' }]}
                  >
                    <Input placeholder="Digite o IBAN" />
                  </Form.Item>
                </Col>
              </Row>
            </Panel>

            {/* Seção: Horário de Funcionamento */}
            <Panel header="Horário de Funcionamento" key="5">
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="horaAbertura"
                    label="Hora de Abertura"
                    rules={[{ required: true, message: 'Por favor, selecione a hora de abertura!' }]}
                  >
                    <DatePicker picker="time" format="HH:mm" style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="horaFechamento"
                    label="Hora de Fechamento"
                    rules={[{ required: true, message: 'Por favor, selecione a hora de fechamento!' }]}
                  >
                    <DatePicker picker="time" format="HH:mm" style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
            </Panel>

            {/* Seção: Configurações do Sistema */}
            <Panel header="Configurações do Sistema" key="6">
              <Form.Item
                name="preferencias"
                label="Preferências"
              >
                <Input.TextArea rows={4} placeholder="Digite as preferências e opções do sistema" />
              </Form.Item>
            </Panel>

            {/* Seção: Logotipo da Empresa */}
            <Panel header="Logotipo da Empresa" key="7">
              <Form.Item
                name="logo"
                label="Upload do Logotipo"
                valuePropName="fileList"
                getValueFromEvent={({ file }: any) => file.originFileObj}
              >
                <Upload
                  listType="picture"
                  maxCount={1}
                  beforeUpload={() => false} // Prevenir upload automático
                >
                  <Button icon={<UploadOutlined />}>Enviar Logotipo</Button>
                </Upload>
              </Form.Item>
            </Panel>

          </Collapse>

          <Form.Item style={{ marginTop: '24px' }}>
            <Button type="primary" htmlType="submit" loading={loading}>Salvar Configurações</Button>
          </Form.Item>
        </Form>
      </div>
    </AdminLayout>
  );
};

export default ConfiguracoesEmpresa;
