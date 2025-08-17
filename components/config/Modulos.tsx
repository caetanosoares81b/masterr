import { Tabs, Form, Input, Select, Checkbox, Button, Divider, Row, Col, Switch, Upload } from 'antd';
const { TabPane } = Tabs;
const { Option } = Select;

export default function Modules(){
    const [form] = Form.useForm();
    return(<>
       <div className="max-w-4xl mx-auto p-4 bg-gray-100 rounded-lg shadow-md">
              <Tabs defaultActiveKey="1">
                {/* POS */}
                <TabPane tab="POS" key="1">
                  <Form form={form} layout="vertical">
                    <Form.Item label="Ativar POS" name="ativarPOS" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                    <Form.Item label="Tipo de POS" name="tipoPOS">
                      <Select>
                        <Option value="mobile">Móvel</Option>
                        <Option value="desktop">Desktop</Option>
                      </Select>
                    </Form.Item>
                    <Form.Item label="Configurações de Impressão" name="configuracoesImpressao">
                      <Input />
                    </Form.Item>
                    <Form.Item label="Métodos de Pagamento" name="metodosPagamentoPOS">
                      <Select mode="multiple">
                        <Option value="cartaoCredito">Cartão de Crédito</Option>
                        <Option value="transferencia">Transferência Bancária</Option>
                        <Option value="dinheiro">Dinheiro</Option>
                      </Select>
                    </Form.Item>
                    <Form.Item label="Integração com Estoque" name="integracaoEstoque">
                      <Switch />
                    </Form.Item>
                  </Form>
                </TabPane>

                {/* Stock */}
               <TabPane tab="Configuração de POS" key="2">
  <Form form={form} layout="vertical">
    {/* Métodos de Controle de Stock */}
    <Form.Item
      label="Métodos de Controle de Stock"
      name="metodosControleStock"
      rules={[{ required: true, message: 'Por favor, selecione pelo menos um método!' }]}
    >
      <Select mode="multiple" placeholder="Selecione os métodos de controle">
        <Option value="manual">Manual</Option>
        <Option value="automatico">Automático</Option>
      </Select>
    </Form.Item>

    {/* Alertas de Stock Baixo */}
    <Form.Item
      label="Alertas de Stock Baixo"
      name="alertasStockBaixo"
      rules={[{ required: true, message: 'Por favor, insira um valor para o alerta de stock baixo!' }]}
    >
      <Input placeholder="Defina o valor de alerta para stock baixo" />
    </Form.Item>

    {/* Cálculo de Reposição */}
    <Form.Item
      label="Cálculo de Reposição"
      name="calculoReposicao"
      rules={[{ required: true, message: 'Por favor, insira o cálculo de reposição!' }]}
    >
      <Input placeholder="Defina o cálculo de reposição" />
    </Form.Item>

    {/* Integração com POS */}
    <Form.Item label="Integração com POS" name="integracaoPOS" valuePropName="checked">
      <Switch />
    </Form.Item>

    {/* Métodos de Pagamento */}
    <Form.Item
      label="Métodos de Pagamento"
      name="metodosPagamento"
      rules={[{ required: true, message: 'Por favor, selecione pelo menos um método de pagamento!' }]}
    >
      <Select mode="multiple" placeholder="Selecione os métodos de pagamento">
        <Option value="cartaoCredito">Cartão de Crédito</Option>
        <Option value="cartaoDebito">Cartão de Débito</Option>
        <Option value="dinheiro">Dinheiro</Option>
      </Select>
    </Form.Item>

    {/* Configurações de Impressora */}
    <Form.Item
      label="Impressora"
      name="impressora"
      rules={[{ required: true, message: 'Por favor, selecione uma impressora!' }]}
    >
      <Select placeholder="Selecione a impressora">
        <Option value="térmica">Térmica</Option>
        <Option value="laser">Laser</Option>
      </Select>
    </Form.Item>

    {/* Moeda de Transação */}
    <Form.Item
      label="Moeda de Transação"
      name="moedaTransacao"
      rules={[{ required: true, message: 'Por favor, selecione uma moeda!' }]}
    >
      <Select placeholder="Selecione a moeda">
        <Option value="MZN">MZN (Metical)</Option>
        <Option value="USD">USD (Dólar)</Option>
        <Option value="EUR">EUR (Euro)</Option>
      </Select>
    </Form.Item>

    {/* Integração com Sistema de Contabilidade */}
    <Form.Item label="Integração com Sistema de Contabilidade" name="integracaoContabilidade" valuePropName="checked">
      <Switch />
    </Form.Item>

    {/* Permissões de Acesso */}
    
    <Form.Item
      label="Permissões de Acesso"
      name="permissoesAcesso"
      rules={[{ required: true, message: 'Por favor, selecione pelo menos um usuário!' }]}
    >
      <Select mode="multiple" placeholder="Selecione os usuários com acesso">
        <Option value="admin">Admin</Option>
        <Option value="gerente">Gerente</Option>
        <Option value="caixa">Caixa</Option>
      </Select>
    </Form.Item>
  </Form>
</TabPane>

              </Tabs>
              <Button type="primary" htmlType="submit">
                Salvar Configurações
              </Button>
            </div>
    </>)
}