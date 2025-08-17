import { useEffect, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { message } from 'antd';
import React from 'react';
import { Empresa } from '@/components/types/companyType';
import { decode } from 'jsonwebtoken';

interface Item {
  description: any;
  descricao: string;
  preco_venda: number;
  qty: number;
  iva: number;  // Add IVA field
}

interface InvoiceProps {
  items: Item[];
  userId: number;
  totalValue: number;
  company: any;
}

interface DecodedToken {
  nome: any;
  empresa_id: any;
  empresa: any;
  id: number;
  exp?: number;
}

const Invoices = ({ items, userId, totalValue, company }: InvoiceProps) => {
  const [companys, setCompany] = useState<Empresa | null>(null);
  const [user, setUser] = useState<any>('');
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          setUser(decodedUser.nome);
          setCompany(decodedUser.empresa);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);

  useEffect(() => {
    // Gera o código de barras assim que os itens forem alterados
    const barcodeElement = document.getElementById("barcode");
    if (barcodeElement) {
      const invoiceNumber = `INV${Math.floor(Math.random() * 1000000)}`;
      JsBarcode(barcodeElement, invoiceNumber, {
        format: "CODE128",
        displayValue: true,
        fontSize: 18,
      });
    }
  }, [items]);

  const handleFinalizeSale = async () => {
    if (items.length === 0) {
      return message.warning('Nenhum item para salvar.');
    }
    try {
      const response = await fetch(`${URL_BASE}/realizarVenda`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('user')}`,
        },
        body: JSON.stringify({
          userId,
          items,
          total: totalValue,
        }),
      });
      if (!response.ok) throw new Error('Erro ao finalizar venda');
      message.success('Venda finalizada com sucesso');
    } catch (error) {
      console.error(error);
      message.error('Erro ao finalizar a venda');
    }
  };

  const handlePrintInvoice = async () => {
    if (items.length === 0) {
      alert('Nenhum item para imprimir.');
      return;
    }
    // Abre uma nova janela para a impressão
    const invoiceWindow = window.open('', 'PRINT', 'height=600,width=800');
    if (invoiceWindow) {
      invoiceWindow.document.write(`
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Receipt</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
                @page {
                    size: 58mm auto;
                    margin: 0;
                }
                .receipt {
                    width: 200px;
                    background: white;
                    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                    padding: 20px;
                    margin: 20px;
                    font-family: Arial, sans-serif;
                }
                .receipt-header {
                    font-weight: bold;
                    text-align: center;
                    margin-bottom: 10px;
                }
                .receipt-section {
                    margin-bottom: 10px;
                }
                .receipt-item {
                    display: flex;
                    justify-content: space-between;
                    font-size: 11px;
                }
                .receipt-total {
                    font-weight: bold;
                }
                .receipt-footer {
                    text-align: center;
                    margin-top: 10px;
                }
                .dotted-line {
                    border-bottom: 1px dotted #000;
                    margin: 10px 0;
                }
                #barcode {
                    margin-top: 10px;
                    width: 100%;
                    height: 40px;
                    overflow: hidden;
                }
                .bank-details {
                    border-top: 1px dotted #000;
                    padding-top: 5px;
                    margin-top: 10px;
                    font-size: 10px;
                    line-height: 1.2;
                }
                .bank-details div {
                    margin-bottom: 2px;
                }
                .footer-note {
                    margin-top: 10px;
                    padding-top: 5px;
                    border-top: 1px dotted #000;
                    font-size: 10px;
                }
            </style>
        </head>
        <body class="bg-gray-100 flex justify-center items-start">
            <div class="receipt">
                <div class="receipt-header">RECIBO</div>
                <div class="text-center">${companys?.descricao || ''}</div>
                <div class="dotted-line"></div>
                <div class="receipt-section">
                    <div class="receipt-item">
                        <span>Localização:</span>
                        <span>${companys?.cidade || ''} - ${companys?.bairro || ''}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Telefone:</span>
                        <span>${companys?.numero || ''}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Data:</span>
                        <span>${new Date().toLocaleDateString()}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Operador:</span>
                        <span>${user || ''}</span>
                    </div>
                </div>
                <div class="dotted-line"></div>
                <div class="receipt-section">
                    ${items
                      .map(
                        (item: { descricao: string; preco_venda: number; qty: number; iva: number; }) =>
                          `<div class="receipt-item">
                              <div style="display: flex; flex-direction: column; flex: 1;">
                                  <span>${item.descricao}</span>
                                  <small>IVA: ${item.iva}%</small>
                              </div>
                              <div style="text-align: right;">
                                  <div>${(item.preco_venda * item.qty).toFixed(2)} MT</div>
                                  <small>${(item.preco_venda * item.qty * (item.iva/100)).toFixed(2)} MT</small>
                              </div>
                           </div>`
                      )
                      .join('')}
                </div>
                <div class="dotted-line"></div>
                <div class="receipt-section">
                    <div class="receipt-item">
                        <span>Subtotal</span>
                        <span>${items
                          .reduce((total: number, item: { preco_venda: number; qty: number; }) => 
                              total + (item.preco_venda * item.qty), 0)
                          .toFixed(2)} MT</span>
                    </div>
                    <div class="receipt-item">
                        <span>Total IVA</span>
                        <span>${items
                          .reduce((total: number, item: { preco_venda: number; qty: number; iva: number; }) => 
                              total + (item.preco_venda * item.qty * (item.iva/100)), 0)
                          .toFixed(2)} MT</span>
                    </div>
                    <div class="receipt-item receipt-total">
                        <span>Total</span>
                        <span>${items
                          .reduce((total: number, item: { preco_venda: number; qty: number; iva: number; }) => 
                              total + (item.preco_venda * item.qty * (1 + item.iva/100)), 0)
                          .toFixed(2)} MT</span>
                    </div>
                </div>
                <div class="dotted-line"></div>
                <div class="bank-details" style="text-align: left; margin-top: 10px; font-size: 10px;">
                    <div>Dados Bancários:</div>
                    <div>Banco: ${companys?.banco || ''}</div>
                    <div>Conta: ${companys?.numeroConta || ''}</div>
                    <div>NIB: ${companys?.nib || ''}</div>
                    <div>IBAN: ${companys?.iban || ''}</div>
                    <div>SWIFT: ${companys?.swift || ''}</div>
                </div>
                <div class="footer-note" style="margin-top: 10px;">
                    <b>Obrigado pela preferência!</b>
                    <div class="note">* * * Não serve como fatura * * *</div>
                    <div class="note">Processado por: ${user || ''}</div>
                </div>
                <div class="receipt-footer">
                    <span>RECIBO N.º:</span><br />
                    <svg id="barcode"></svg>
                </div>
            </div>
        </body>
        </html>
      `);
      invoiceWindow.document.close();
      const invoiceNumber = `INV${Math.floor(Math.random() * 1000000)}`;
      const barcodeElement = invoiceWindow.document.getElementById("barcode");
      if (barcodeElement) {
        JsBarcode(barcodeElement, invoiceNumber, {
          format: "CODE128",
          displayValue: true,
          fontSize: 25,
        });
      }
      invoiceWindow.focus();
      invoiceWindow.print();
      invoiceWindow.close();
    }
  };

  // Retorna o conteúdo do recibo, que pode ser referenciado para impressão
  return (
    <div className="receipt-content">
      <div className="receipt-header">RECIBO</div>
      <div className="text-center">{companys?.descricao || ''}</div>
      <div className="dotted-line" style={{ borderBottom: '1px dotted #000', margin: '10px 0' }}></div>
      <div className="receipt-section" style={{ fontSize: '11px' }}>
        <div className="receipt-item">
          <span>Localização:</span>
          <span>{companys?.cidade || ''} - {companys?.bairro || ''}</span>
        </div>
        <div className="receipt-item">
          <span>Telefone:</span>
          <span>{companys?.numero || ''}</span>
        </div>
        <div className="receipt-item">
          <span>Data:</span>
          <span>{new Date().toLocaleDateString()}</span>
        </div>
        <div className="receipt-item">
          <span>Operador:</span>
          <span>{user || ''}</span>
        </div>
      </div>
      <div className="dotted-line" style={{ borderBottom: '1px dotted #000', margin: '10px 0' }}></div>
      <div className="receipt-section">
        {items.map((item: { descricao: string; preco_venda: number; qty: number; iva: number; }, index: number) => (
          <div key={index} className="receipt-item" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <span>{item.descricao}</span>
              <small>IVA: {item.iva}%</small>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div>{(item.preco_venda * item.qty).toFixed(2)} MT</div>
              <small>{(item.preco_venda * item.qty * (item.iva/100)).toFixed(2)} MT</small>
            </div>
          </div>
        ))}
      </div>
      <div className="dotted-line" style={{ borderBottom: '1px dotted #000', margin: '10px 0' }}></div>
      <div className="receipt-section" style={{ fontSize: '11px' }}>
        <div className="receipt-item" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Subtotal</span>
          <span>{items.reduce((total: number, item: { preco_venda: number; qty: number; }) => total + (item.preco_venda * item.qty), 0).toFixed(2)} MT</span>
        </div>
        <div className="receipt-item" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Total IVA</span>
          <span>{items.reduce((total: number, item: { preco_venda: number; qty: number; iva: number; }) => total + (item.preco_venda * item.qty * (item.iva/100)), 0).toFixed(2)} MT</span>
        </div>
        <div className="receipt-item receipt-total" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
          <span>Total</span>
          <span>{items.reduce((total: number, item: { preco_venda: number; qty: number; iva: number; }) => total + (item.preco_venda * item.qty * (1 + item.iva/100)), 0).toFixed(2)} MT</span>
        </div>
      </div>
      <div className="dotted-line" style={{ borderBottom: '1px dotted #000', margin: '10px 0' }}></div>
      <div className="bank-details" style={{ textAlign: 'left', marginTop: '10px', fontSize: '10px' }}>
        <div>Dados Bancários:</div>
        <div>Banco: {companys?.banco || ''}</div>
        <div>Conta: {companys?.numeroConta || ''}</div>
        <div>NIB: {companys?.nib || ''}</div>
        <div>IBAN: {companys?.iban || ''}</div>
        <div>SWIFT: {companys?.swift || ''}</div>
      </div>
      <div className="footer-note" style={{ marginTop: '10px' }}>
        <b>Obrigado pela preferência!</b>
        <div className="note">* * * Não serve como fatura * * *</div>
        <div className="note">Processado por: {user || ''}</div>
      </div>
      <div className="receipt-footer" style={{ textAlign: 'center', marginTop: '10px', fontSize: '11px' }}>
        <span>RECIBO N.º:</span><br />
        <svg id="barcode"></svg>
      </div>
    </div>
  );
};

export default Invoices;
