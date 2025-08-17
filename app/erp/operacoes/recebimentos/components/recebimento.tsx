import React from 'react';
import { Table, Typography } from 'antd';

interface Servico {
  codigo: string;
  artigo: string;
  valorTotal: string;
  desconto: string;
  quantidade: number;
}

interface PrintRecebimentoProps {
  tipoDocumento: string;
  codigoCliente: string;
  nomeCliente: string;
  servicos: Servico[];
}

const { Title } = Typography;

const PrintRecebimento: React.FC<PrintRecebimentoProps> = ({
  tipoDocumento,
  codigoCliente,
  nomeCliente,
  servicos,
}) => {
  return (
    <div>
      <Title level={1}>Recebimento</Title>
      <h2>Detalhes do Documento</h2>
      <p>Tipo Documento: {tipoDocumento}</p>
      <p>Código Cliente: {codigoCliente}</p>
      <p>Nome Cliente: {nomeCliente}</p>
      <h3>Lista de Serviços/Artigos</h3>
      <Table
        dataSource={servicos}
        pagination={false}
        scroll={{ x: "max-content" }}
        columns={[
          {
            title: 'Código',
            dataIndex: 'codigo',
          },
          {
            title: 'Artigo',
            dataIndex: 'artigo',
          },
          {
            title: 'Valor Total',
            dataIndex: 'valorTotal',
          },
          {
            title: 'Desconto',
            dataIndex: 'desconto',
          },
          {
            title: 'Quantidade',
            dataIndex: 'quantidade',
          },
        ]}
      />
    </div>
  );
};

export default PrintRecebimento;
