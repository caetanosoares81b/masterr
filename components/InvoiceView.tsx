import React from 'react';
import { Modal, Button, Table, Typography } from 'antd';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InvoiceItem } from './types/productTypes';

interface InvoicePreviewProps {
  visible: boolean;
  onClose: () => void;
  invoice: {
    documentType: string;
    series: string;
    number: string;
    clientName: string;
    nif: string;
    clientInfo: {
      nome: string;
      telefone: string;
      endereco: string;
      email: string;
      nif: string;
    };
    sellerInfo: {
      nome: string;
      telefone: string;
      endereco: string;
      email: string;
      nif: string;
    };
  };
  items: InvoiceItem[]; // Use o tipo importado
}

const { Title } = Typography;

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ visible, onClose, invoice, items }) => {
  // Função para calcular o total bruto
  const calculateTotalBeforeTax = (items: InvoiceItem[]): number => {
    return items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  };

  // Função para calcular o total após descontos e impostos
  const calculateFinalTotal = (items: InvoiceItem[], taxRate: number): number => {
    const subtotal = calculateTotalBeforeTax(items);
    const discount = 0; // Adicionar lógica se houver desconto
    const taxAmount = subtotal * (taxRate / 100);
    return subtotal - discount + taxAmount;
  };

  const columns = [
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
    },
    {
      title: 'Preço',
      dataIndex: 'price', // Corrigido para 'price'
      key: 'price', // Corrigido para 'price'
    },
    {
      title: 'Quantidade',
      dataIndex: 'quantity', // Corrigido para 'quantity'
      key: 'quantity', // Corrigido para 'quantity'
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
    },
  ];

  const exportPDF = () => {
    const input = document.getElementById('invoice-preview');
    if (input) {
      html2canvas(input, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        const pdfHeight = Math.ceil(imgHeight);
        
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, pdfHeight);
        pdf.save(`fatura_${invoice.number}.pdf`);
      });
    }
  };

  const taxRate = 5; // Porcentagem do imposto
  const subtotal = calculateTotalBeforeTax(items);
  const finalTotal = calculateFinalTotal(items, taxRate);

  return (
    <Modal
      title={`Fatura ${invoice.documentType} - Série ${invoice.series} - Nº ${invoice.number}`}
      visible={visible}
      onCancel={onClose}
      footer={[
        <Button key="export" onClick={exportPDF}>
          Exportar PDF
        </Button>,
        <Button key="close" onClick={onClose}>
          Fechar
        </Button>,
      ]}
      width={1000}
      bodyStyle={{ padding: '24px' }}
      destroyOnClose
    >
      <div id="invoice-preview" className="max-w-4xl mx-auto bg-white p-8 mt-10 shadow-md">
        <div className="flex justify-between items-center mb-8">
          <div>
            <img src="https://placehold.co/100x100" alt="Company Logo" className="h-16 w-auto object-contain" />
            <h2 className="text-xl font-bold mt-2">INVOMA LTD</h2>
          </div>
          <div className="text-right">
            <h1 className="text-4xl font-bold">FATURA</h1>
            <p className="text-gray-600">Nº da fatura: <span className="font-bold">#{invoice.number}</span></p>
            <p className="text-gray-600">Data: <span className="font-bold">{new Date().toLocaleDateString()}</span></p>
          </div>
        </div>
        <div className="flex justify-between mb-8">
        <div>
  <h3 className="font-bold">Faturar para:</h3>
  <p><strong>Nome:</strong> {invoice.clientInfo?.nome || 'Não disponível'}</p>
  <p><strong>Endereço:</strong> {invoice.clientInfo?.endereco || 'Não disponível'}</p>
  <p><strong>Email:</strong> {invoice.clientInfo?.email || 'Não disponível'}</p>
  <p><strong>NIF:</strong> {invoice.clientInfo?.nif || 'Não disponível'}</p>
</div>

          <div className="text-right">
            <h3 className="font-bold">Pagar para:</h3>
            <p>{invoice.sellerInfo.nome}</p>
            <p>{invoice.sellerInfo.endereco}</p>
            <p>{invoice.sellerInfo.email}</p>
            <p>{invoice.sellerInfo.nif}</p>
          </div>
        </div>
        <Table
          columns={columns}
          dataSource={items}
          pagination={false}
          rowKey="key" // Certifique-se de que `key` é uma string
        />
        <div className="flex justify-between mb-8">
          <div>
            <h3 className="font-bold">Informações de pagamento:</h3>
            <p>Conta - 236************928</p>
            <p>Quantia: {finalTotal.toFixed(2)} MT</p>
          </div>
          <div className="text-right">
            <table className="w-full">
              <tbody>
                <tr>
                  <td className="py-2">Subtotal</td>
                  <td className="text-right py-2">{subtotal.toFixed(2)} MT</td>
                </tr>
                <tr>
                  <td className="py-2">Desconto (0%)</td>
                  <td className="text-right py-2">-0 MT</td>
                </tr>
                <tr>
                  <td className="py-2">Imposto ({taxRate}%)</td>
                  <td className="text-right py-2">+ {(subtotal * (taxRate / 100)).toFixed(2)} MT</td>
                </tr>
                <tr className="border-t">
                  <td className="font-bold py-2">Total geral</td>
                  <td className="text-right font-bold py-2">{finalTotal.toFixed(2)} MT</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default InvoicePreview;
