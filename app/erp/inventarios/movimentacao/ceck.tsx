"use client";
import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, message, Spin, Row, Col, Typography, Card, InputNumber } from 'antd';

import { InfoCircleOutlined } from '@ant-design/icons';
import { jwtDecode } from 'jwt-decode';
import InventarioLayout from '../page';

const { Option } = Select;
const { Title, Text } = Typography;

interface valuesFormularioMovimentacao {
  destino: any;
  origem: any;
  artigo: string;
  quantidade: number;
  tipo: string;
  motivo: string;
  localizacao: string;
}

const PaginaMovimentacao: React.FC = () => {
  const [formulario] = Form.useForm();
  const [carregando, setCarregando] = useState<boolean>(false);
  const [artigos, setArtigos] = useState<any[]>([]); // Lista de artigos
  const [armazens, setArmazens] = useState<any[]>([]); // Lista de armazéns
  const [artigoSelecionado, setartigoSelecionado] = useState<any | null>(null); // artigo selecionado
  const [estoqueartigo, setEstoqueartigo] = useState<number>(0); // Estoque atual
  const [estoqueMinimoartigo, setEstoqueMinimoartigo] = useState<number>(0); // Estoque mínimo
  const [idEmpresa, setIdEmpresa] = useState<string | null>(null);
  const [idUsuario, setIdUsuario] = useState<string | null>(null);
  const [movimento, setMovimento] = useState('');
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const tokenDecodificado = jwtDecode<{ id: string }>(token);
        setIdUsuario(tokenDecodificado.id || null);
      } catch (erro) {
        console.error("Erro ao decodificar o token:", erro);
      }
    }
  }, []);


  console.log(artigoSelecionado)
  useEffect(() => {
    const dadosEmpresa = JSON.parse(localStorage.getItem("companyData") || '{}');
    if (dadosEmpresa && dadosEmpresa.id) {
      setIdEmpresa(dadosEmpresa.id);
    }
  }, []);

  
    const buscarDados = async () => {
      if (!idEmpresa) return;

      try {
        setCarregando(true);

        const respostaArmazens = await fetch(
          `${process.env.NEXT_PUBLIC_URL_BASE}/armazens/${idEmpresa}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
            },
          }
        );
        if (!respostaArmazens.ok) {
          throw new Error('Erro ao buscar armazéns');
        }
        const dadosArmazens = await respostaArmazens.json();
        setArmazens(dadosArmazens);

        const respostaArtigos = await fetch(
          `${process.env.NEXT_PUBLIC_URL_BASE}/artigosbyuser/${idEmpresa}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
            },
          }
        );
        if (!respostaArtigos.ok) {
          throw new Error('Erro ao buscar artigos');
        }
        const dadosArtigos = await respostaArtigos.json();
        setArtigos(dadosArtigos);
        

        setCarregando(false);
      } catch (erro: unknown) {
        if (erro instanceof Error) {
          console.error('Erro ao buscar dados:', erro.message);
          message.error('Não foi possível carregar os dados. Por favor, recarregue a página.', 3);
        } else {
          console.error('Erro desconhecido ao buscar dados:', erro);
          message.error('Ocorreu um erro desconhecido. Por favor, tente novamente.', 3);
        }
        setCarregando(false);
      }
    };
    useEffect(() => {
    buscarDados();
  }, [idEmpresa]);



  const aoAlterarartigo = async (valor: string) => {
    const selecionado = artigos.find((artigo) => artigo.id === valor);
    if (selecionado) {
      setartigoSelecionado(selecionado);
      setEstoqueartigo(selecionado.estoque_reposicao);
      setEstoqueMinimoartigo(selecionado.estoque_minimo);
    }
  };

  const aoAlterarQuantidade = (valor: number | null) => {
    if (valor === null) return;

    if (valor <= estoqueMinimoartigo) {
      return message.warning(`A quantidade está próxima ou abaixo do estoque mínimo!`, 3);
    }

    if (valor < estoqueMinimoartigo) {
      return message.error(`Estoque insuficiente! A quantidade inserida é menor que o estoque mínimo.`, 3);
    }

    if (valor > estoqueartigo) {
      return message.error(`Estoque insuficiente para realizar a movimentação.`, 3);
    }
  };

  const aoSubmeterMovimentacao = async (values: valuesFormularioMovimentacao) => {
    console.log(values)
    setCarregando(true);
    try {
      // Preparando os dados da movimentação
      const dadosMovimentacao = {
        artigo: values.artigo,
        quantidade: values.quantidade,
        tipo: values.tipo,
        motivo: values.motivo,
        localizacao: values.localizacao,
        idEmpresa: idEmpresa,
        idUsuario: idUsuario,
        origem:values.origem,
        destino:values.destino
      };
  
      // Enviando a movimentação para o back-end
      const resposta = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/movimentacao`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify(dadosMovimentacao),
      });
  
      if (!resposta.ok) {
        throw new Error('Erro ao registrar movimentação');
      }
  
      // Resposta de sucesso
      message.success('Movimentação registrada com sucesso!');
      formulario.resetFields();
      buscarDados()
    } catch (erro: unknown) {
      setCarregando(false);
      if (erro instanceof Error) {
        console.error('Erro ao registrar movimentação:', erro.message);
        message.error('Não foi possível registrar a movimentação. Por favor, tente novamente.', 3);
      } else {
        console.error('Erro desconhecido:', erro);
        message.error('Ocorreu um erro desconhecido. Por favor, tente novamente.', 3);
      }
    } finally {
      setCarregando(false);
    }
  };
  

  return (
    <InventarioLayout>
      

      <Title level={2}>Registrar Movimentação de Estoque</Title>
      <Spin spinning={carregando}>
        <Card>
       
            
          <Form
            form={formulario}
            onFinish={aoSubmeterMovimentacao}
            layout="vertical"
            id="formularioMovimentacao"
          >
            <Row justify="start" gutter={16} style={{ marginBottom: 16 }}>
        <Col>
          <Button
            type="primary"
            style={{ marginRight: 8 }}
            onClick={() => formulario.resetFields()}
          >
            Resetar Formulário
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            form="formularioMovimentacao"
            
            loading={carregando}
          >
            Registrar Movimentação
          </Button>
        </Col>
      </Row>
      {artigoSelecionado && (
                  <div className=' w-full bg-yellow-300 rounded-md p-5 text-white'>
                    <Text type="secondary">
                      <InfoCircleOutlined /> Estoque atual: {estoqueartigo} unidades
                    </Text>
                  </div>
                )}
            <div className='grid grid-cols-3 gap-5'>
     
                <Form.Item
                  label="artigo"
                  name="artigo"
                  rules={[{ required: true, message: 'Selecione um artigo' }]}
                >
                  <Select
                    placeholder="Selecione um artigo"
                    onChange={aoAlterarartigo}
                    loading={carregando}
                  >
                    {artigos.map((artigo) => (
                      <Option key={artigo.id} value={artigo.id}>
                        {artigo.descricao}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
     

      
               

           
                <Form.Item
                  label="Quantidade"
                  name="quantidade"
                  rules={[
                    { required: true, message: 'Informe a quantidade' },
                    { type: 'number', min: 1, message: 'A quantidade deve ser maior que 0' },
                    {
                      validator: (_, valor) => {
                        if (valor && valor > estoqueartigo) {
                          return Promise.reject(new Error('Quantidade excede o estoque disponível.'));
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    min={1}
                    max={estoqueartigo}
                    placeholder="Quantidade"
                    style={{ width: '100%' }}
                    onChange={aoAlterarQuantidade}
                  />
                </Form.Item>
         
                <Form.Item
                  label="Tipo de Movimentação"
                  name="tipo"
                  rules={[{ required: true, message: 'Selecione o tipo de movimentação' }]}
                  
                >
                  <Select placeholder="Selecione o tipo de movimentação" onChange={(e)=>setMovimento(e)}>
                    <Option value="entrada">Entrada</Option>
                    <Option value="saida">Saída</Option>
                  </Select>
                </Form.Item>
            
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
  <Form.Item
    label="Localização"
    name="localizacao"
    rules={[{ required: true, message: 'Selecione uma localização' }]}
  >
    <Select placeholder="Selecione uma localização">
      {armazens.map((armazem) => (
        <Option key={armazem.id} value={armazem.id}>
          {armazem.descricao}
        </Option>
      ))}
    </Select>
  </Form.Item>

  {movimento === 'entrada' && (
        <Form.Item
          label="Origem"
          name="origem"
          rules={[{ required: true, message: 'Informe a origem' }]}
        >
          <Input placeholder="Informe a origem" />
        </Form.Item>
      )}

      {movimento === 'saida' && (
        <Form.Item
          label="Destino"
          name="destino"
          rules={[{ required: true, message: 'Informe o destino' }]}
        >
          <Input placeholder="Informe o destino" />
        </Form.Item>
      )}
</div>


            <Row gutter={16}>
              <Col span={24}>
                <Form.Item
                  label="Motivo"
                  name="motivo"
                  rules={[{ required: true, message: 'Informe o motivo da movimentação' }]}
                >
                  <Input.TextArea placeholder="Descreva o motivo da movimentação" />
                </Form.Item>
              </Col>
            </Row>
            
          </Form>
        </Card>
      </Spin>
    </InventarioLayout>
  );
};

export default PaginaMovimentacao;
