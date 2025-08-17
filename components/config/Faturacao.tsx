import { Button, Form, Input, Select, Switch } from "antd";
const { Option } = Select;
export default function Faturacao(){
    const [form] = Form.useForm();
    return(
        
        <>
        <Form form={form} layout="vertical">
                    <Form.Item label="Ativar Faturação" name="ativarFaturacao">
                      <Switch />
                    </Form.Item>
                    <Form.Item label="Série de Faturas" name="serieFaturas">
                      <Input />
                    </Form.Item>
                    <Form.Item label="Modelo de Documento" name="modeloDocumento">
                      <Input />
                    </Form.Item>
                    <Form.Item label="Condições de Pagamento" name="condicoesPagamento">
                      <Select mode="multiple" placeholder="Selecione as condições de pagamento">
                        <Option value="30dias">30 dias</Option>
                        <Option value="60dias">60 dias</Option>
                        <Option value="90dias">90 dias</Option>
                      </Select>
                    </Form.Item>
                    <Form.Item label="Taxas de IVA/Imposto" name="taxasIVA">
                      <Input placeholder="Ex: 23%" />
                    </Form.Item>
                    <Form.Item label="Métodos de Pagamento" name="metodosPagamento">
                      <Select mode="multiple" placeholder="Selecione os métodos de pagamento">
                        <Option value="cartaoCredito">Cartão de Crédito</Option>
                        <Option value="transferencia">Transferência Bancária</Option>
                        <Option value="boleto">Boleto Bancário</Option>
                      </Select>
                    </Form.Item>
                    <Form.Item label="Emitir Faturas Automáticas" name="emitirFaturasAutomaticas">
                      <Switch />
                    </Form.Item>
                    <Form.Item label="Modelo de Fatura" name="modeloFatura">
                      <Input placeholder="URL ou caminho do modelo de fatura" />
                    </Form.Item>
                    <Form.Item label="Número Inicial da Fatura" name="numeroInicialFatura">
                      <Input type="number" />
                    </Form.Item>
                    <Form.Item label="Impressão em PDF" name="impressaoPDF">
                      <Switch />
                    </Form.Item>
                    <Button type="primary" htmlType="submit">
                Salvar Configurações
              </Button>
                  </Form>
        </>
    )
}