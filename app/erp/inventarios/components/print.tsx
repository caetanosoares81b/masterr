import React from 'react';
import { Modal, Button, Table } from 'antd';
import dayjs from 'dayjs';
import { PrintPreviewProps } from './types'; // Ajuste o caminho conforme o seu projeto

const PrintPreview: React.FC<PrintPreviewProps> = ({ data, onClose }) => {
  // Configuração das colunas da tabela
  const columns = [
    { title: 'Código', dataIndex: 'codigo', key: 'codigo', width: '15%' },
    { title: 'Descrição', dataIndex: 'descricao', key: 'descricao', width: '35%' },
    { title: 'Armazém', dataIndex: 'codigo_armazem', key: 'codigo_armazem', width: '10%' },
    { title: 'Lote', dataIndex: 'descricao_lote', key: 'descricao_lote', width: '10%' },
    { title: 'Quantidade', dataIndex: 'estoque_reposicao', key: 'estoque_reposicao', width: '10%' },
    {
      title: 'Valor Unitário (MZN)',
      dataIndex: 'preco_compra',
      key: 'preco_compra',
      width: '10%',
      render: (value: number) => `MZN ${value.toFixed(2)}`,
    },
    {
      title: 'Total (MZN)',
      key: 'total',
      width: '10%',
      render: (_: any, record: { estoque_reposicao: number; preco_compra: number; }) =>
        `MZN ${(record.estoque_reposicao * record.preco_compra).toFixed(2)}`,
    },
  ];

  // Calcular totais
  const totalQuantidade = data.artigos.reduce(
    (sum: number, artigo: any) => sum + artigo.estoque_reposicao,
    0
  );
  const totalValor = data.artigos.reduce(
    (sum: number, artigo: any) => sum + artigo.estoque_reposicao * artigo.preco_compra,
    0
  );

  return (
    <Modal
      visible={true}
      title="Relatório de Inventário"
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Fechar
        </Button>,
        <Button key="print" type="primary" onClick={() => window.print()}>
          Imprimir
        </Button>,
      ]}
      width={1200}
      bodyStyle={{ padding: 0 }}
    >
      <div className="print-area" style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        {/* Cabeçalho */}
        <div
          className="print-header"
          style={{
            borderBottom: '2px solid #ddd',
            paddingBottom: '20px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <img
              src="/path/to/logo.png" // Substitua pelo caminho do logotipo
              alt="Logotipo"
              style={{ width: '150px' }}
            />
          </div>
          <div style={{ textAlign: 'right' }}>
            <h1 style={{ margin: 0, fontSize: '24px' }}>Relatório de Inventário</h1>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>{dayjs().format('DD/MM/YYYY')}</p>
          </div>
        </div>

        {/* Detalhes do Documento */}
        <div
          className="document-details"
          style={{
            marginBottom: '20px',
            padding: '10px',
            background: '#f7f7f7',
            borderRadius: '4px',
          }}
        >
          <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td><strong>Tipo de Documento:</strong> {data.documentType || 'Inventário'}</td>
                <td><strong>Número:</strong> {data.numeroDocumento || 'N/A'}</td>
              </tr>
              <tr>
                <td><strong>Série:</strong> {data.serie || 'N/A'}</td>
                <td><strong>Armazém:</strong> {data.armazemOrigem || 'Principal'}</td>
              </tr>
              <tr>
                <td colSpan={2}><strong>Descrição:</strong> {data.descricao || 'Relatório detalhado do estoque atual'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tabela de Itens */}
        <Table
          dataSource={data.artigos}
          columns={columns}
          rowKey="codigo"
          pagination={false}
          style={{ marginBottom: '20px' }}
          bordered
          size="middle"
        />

        {/* Totais */}
        <div
          className="totals"
          style={{
            textAlign: 'right',
            fontSize: '14px',
            marginTop: '10px',
            borderTop: '1px solid #ddd',
            paddingTop: '10px',
          }}
        >
          <p><strong>Total de Quantidades:</strong> {totalQuantidade}</p>
          <p><strong>Total Geral (MZN):</strong> MZN {totalValor.toFixed(2)}</p>
        </div>

        {/* Rodapé */}
        <div
          className="print-footer"
          style={{
            borderTop: '2px solid #ddd',
            paddingTop: '10px',
            textAlign: 'center',
            marginTop: '20px',
          }}
        >
          <p style={{ fontSize: '12px', margin: '5px 0' }}>
            Este relatório foi gerado automaticamente pelo sistema de gestão de inventário.
          </p>
          <p style={{ fontSize: '12px', margin: '5px 0' }}>
            Nome da Empresa - Todos os Direitos Reservados.
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default PrintPreview;
