import { use } from "react";

interface Item {
    id: number;
    sale_id: number;
    code: string;
    descricao: string;
    warehouse_id: number | null;
    batch: string | null;
    quantity: string;
    unit_price: string;
    medida: string;
    discount: string;
    iva: string;
    created_at: string;
    updated_at: string | null;
    series: number;
  }
  
  interface Recebido {
    numero: any;
    id: number;
    vendas_id: number;
    valorRecebido: string;
    data: string;
    user_id: number | null;
    metodoPagamento: string;
  }
  interface ItemToPrint {
    id: number;
    user_id: number | null;
    document_number: number;
    document_type: string;
    series: number;
    total: string;
    iva_total: string;
    client_code: string;
    payment_condition: string;
    loading_location: string;
    unloading_location: string;
    emission_date: string;
    created_at: string;
    updated_at: string | null;
    empresa_id: number;
    tipo_pagamento: string | null;
    forma_pagamento: string | null;
    codigo: string;
    nome: string;
    provincia: string;
    distrito: string;
    bairro: string | null;
    numero: string | null;
    nuit: string;
    telefone1: string;
    telefone2: string | null;
    email: string;
    items: Item[];
    recebidos: Recebido[];
    totalRecebido: number;
    itemsCount: number;
    statusPagamento: string;
  }
interface Empresa {
    logotipoUrl?: string;
    descricao?: string;
    provincia?: string;
    numero?: string;
    email?: string;
    nuit?: string;
    banco?: string;
    numeroConta?: string;
    nib?: string;
    telefone1?: string;
    telefone2?: string;
    website?: string;
    iban?: string;
    swift?: string;
    serieTrabalho?: string;
    iva: string;
    codigo: string;
  }
  
  export const previewFormData = (
itemToPrint: ItemToPrint, printData: any, user: any, logo: any, receipt: any  ) => {
  console.log("itemToPrint:", printData);
    const items = Array.isArray(itemToPrint.items) ? itemToPrint.items : [itemToPrint.items];


    const empresaNome = printData?.descricao || printData?.descricao || "N/A";
    const empresaProvincia = printData?.provincia || printData?.provincia || "N/A";
    const empresaNumero = printData?.numero || printData?.numero || "N/A";
    const empresaEmail = printData?.email || printData?.email || "N/A";
    const empresaNuit = printData?.nuit || printData?.nuit || "N/A";
    const empresaBairro = printData?.bairro || printData?.bairro || "N/A";
    const empresaDistrito = printData.distrito || printData?.distrito || "N/A";
    const empresaWebsite = printData?.website || printData?.website || "N/A";
    const empresaTelefone = printData?.telefone1 || printData?.telefone1 || "N/A";
    const empresaTelefone2 = printData?.telefone2 || printData?.telefone2 || "N/A";
    const empresaBanco = printData?.banco || printData?.banco || "N/A";
    const empresaNumeroConta = printData?.numeroConta || printData?.numeroConta || "N/A";
    const empresaNib = printData?.nib || printData?.nib || "N/A";
    const empresaSwift = printData?.swift || printData?.swift || "N/A";
    const empresaIban = printData?.iban || printData?.iban || "N/A";
    const empresaNuib = printData?.nuibanco || printData?.nuibanco || "N/A";
  
  
    const formatCurrency = (value: number): string =>
      value.toLocaleString("pt-MZ", {
        style: "currency",
        currency: "MZN",
        minimumFractionDigits: 2,
      });
  
    const subtotal = items.reduce(
      (acc: any, item: any) =>
        acc +
        parseFloat(item.unit_price) * parseFloat(item.quantity) -
        parseFloat(item.discount || "0"),
      0
    );
  
    const ivaTotal = parseFloat(itemToPrint.iva_total || "0");
    const total = parseFloat(itemToPrint.total || "0"); // Usar o total do ItemToPrint
      const totalRecebido = itemToPrint.totalRecebido;
  
    const valorPendente = total - totalRecebido;
  
    const formContent = `
      <!DOCTYPE html>
      <html>
      <head>

<style>
  body {
      font-family: Arial, sans-serif;
      max-width: 210mm; /* Tamanho A4 */
      margin: 0 auto;
      padding: 20px;
      font-size: 8px;
      display: flex;
      flex-direction: column;
     
  }
  .page {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
  }
  .page-number {
      position: absolute;
      top: 20px;
      right: 20px;
      font-size: 8px;
      color: #000;
  }
  .print-btn {
      display: block;
      margin-top: 20px;
      padding: 10px 20px;
      background-color: #4CAF50;
      color: white;
      font-size: 16px;
      cursor: pointer;
      border: none;
      border-radius: 5px;
  }
  @media print {
      .print-btn {
          display: none;
      }
      body {
          transform: none;
      }
  }
  .customer-info {
      flex: 0 0 auto;
      text-align: justify;
      max-width: 600px;
      font-size: 8px;
      margin-top: 100px; /* Ajuste este valor conforme necessário */
      margin-left: auto;
      margin-right: auto;
  }
  .header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 60px;
  }
  .logo img {
      width: 120px;
      height: auto;
  }
  .company-info {
      margin-top: 5px;
      line-height: 1.3;
      font-size: 8px;
  }
  .customer-info {
      text-align: left;
      margin-top: 30px;
      font-size: 8px;
  }
  .invoice-number {
      clear: both;
      margin: 20px 0;
      font-weight: bold;
      border-bottom: 1px solid #000;
      padding-bottom: 5px;
      font-size: 8px;
  }
  .invoice-details {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 15px;
  }
  .invoice-details th, .invoice-details td {
      border: none;
      padding: 4px;
      text-align: left;
      font-size: 8px;
  }
  .items-table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
  }
  .items-table th {
      border-top: 1px solid #000;
      border-bottom: 1px solid #000;
      padding: 4px;
      text-align: left;
      font-size: 8px;
  }
  .items-table td {
      padding: 4px;
      text-align: left;
      font-size: 8px;
  }
  .summary {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
  }
  .qr-code {
      width: 100px;
      height: 100px;
  }
  .totals {
      width: 200px;
      border-collapse: collapse;
  }
  .totals td {
      padding: 2px;
      font-size: 8px;
  }
  .bank-details {
      margin-top: 40px;
      font-size: 8px;
  }
  .footer {
      text-align: center;
      font-size: 8px;
      color: #666;
      position: absolute;
      bottom: 0;
      width: 100%;
  }
  .discount-section {
      display: flex;
      font-size: 8px;
      margin: 5px 0;
  }
  .discount-section > div {
      margin-right: 20px;
  }
  .qr-section {
      font-size: 8px;
  }
  .payment-details {
      margin-top: 20px;
      border-top: 1px solid #000;
      padding-top: 10px;
  }
  .payment-details h3 {
      font-size: 10px;
      margin-bottom: 5px;
  }
  .payment-details table {
      width: 100%;
      border-collapse: collapse;
  }
  .payment-details th, .payment-details td {
      border: 1px solid #ddd;
      padding: 4px;
      text-align: left;
      font-size: 8px;
  }
  .outstanding-balance {
      margin-top: 10px;
      font-size: 8px;
      text-align: right;
  }
  .full-width-line {
      width: 100%;
      border-top: 1px solid #000;
      margin-bottom: 10px;
  }
  .comprimentos {
      text-align: center;
      font-size: 6px; /* Reduz o tamanho do texto */
      margin-top: auto;
      margin-bottom: 20px; /* Espaço entre comprimentos e footer */
      margin-top:150px
  }
</style>
...
<div class="page">
  <div class="page-number">Pag. 1/1</div>
  <div class="full-width-line"></div>
  <div class="header">
    <div class="left-header">
      <div class="logo">
        <img src="${logo || '/api/placeholder/120/50'}" alt="Logo da Empresa">
      </div>
      <div class="company-info">
        <strong>${empresaNome}</strong><br>
        <span>${empresaNuit}</span><br>
        <span>E-mail:</span> ${empresaEmail}<br>
        <span>Tel/Cel:</span> ${empresaTelefone ? empresaTelefone : 'N/A'}/${empresaTelefone2 ? empresaTelefone2 : 'N/A'}<br>
        <span>Website:</span> ${empresaWebsite ? empresaWebsite : ''}<br>
        ${empresaProvincia ? empresaProvincia : ''}, ${empresaDistrito ? empresaDistrito : ''}, ${empresaBairro ? empresaBairro : ''}, ${empresaNumero ? empresaNumero : ''}<br>
      </div>
    </div>
    <div class="customer-info">
      <strong> Exmo.(s) Sr.(s)<br></strong><br>
      ${itemToPrint?.nome || "Cliente Não Definido"}<br>
      ${itemToPrint?.provincia || "Província Não Definida"}<br>
      ${itemToPrint?.distrito || "Distrito Não Definida"}<br>
      ${itemToPrint?.bairro || "Bairro Não Definido"}<br>
    </div>
  </div>
  <div class="invoice-number">
    RECIBO N.º ${receipt.numero || "N/A" } / ${itemToPrint?.series || "N/A"}
    <span style="float: right; font-weight: normal;"></span>
  </div>
  <div class="discount-section">
   
  </div>
  <table class="invoice-details">
    <tr>
      <th>V/NUIT</th>
      <th>Requisição</th>
      <th>Moeda</th>
      <th>Câmbio</th>
      <th>Data</th>
    </tr>
    <tr>
      <td>${itemToPrint?.nuit || "N/A"}</td>
      <td>${itemToPrint?.loading_location || "N/A"}</td>
      <td>MT</td>
      <td>1.00</td>
      <td>${new Date(itemToPrint?.emission_date).toLocaleDateString()}</td>
    </tr>
  </table>
  <table class="items-table">
    <tr>
      <th>Documento</th>
      <th> N.º Doc.</th>
      <th> N.º Prest.</th>
      <th>Documento Valor</th>
      <th>Desc.</th>
      <th>Valor Retencao</th>
    </tr>
    <tr>
      <td>${itemToPrint.document_type}</td>
      <td>${itemToPrint.document_number}</td>
      <td>${itemToPrint.series}</td>
      <td>${formatCurrency(parseFloat(itemToPrint.total))}</td>
      <td>${formatCurrency(0)}</td>
      <td>${formatCurrency(parseFloat(itemToPrint.iva_total))}</td>
    </tr>
  </table>
  <div class="payment-details">
    <h3>Detalhes do Pagamento</h3>
    <table>
      <thead>
        <tr>
          <th>Data</th>
          <th>Valor Pago</th>
          <th>Valor Pendente</th>
          <th>Método de Pagamento</th>
        </tr>
      </thead>
      <tbody>
        ${(() => {
          let pendingAmount = parseFloat(itemToPrint.total);
          // Filter payments up to the current receipt number
          const paymentsUpToReceipt = itemToPrint.recebidos
            .filter((r) => r.numero <= receipt.numero)
            .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

          return paymentsUpToReceipt
            .map(recebido => {
              const valorRecebido = parseFloat(recebido.valorRecebido);
              pendingAmount -= valorRecebido;
              return `
                <tr>
                  <td>${new Date(recebido.data).toLocaleDateString('pt-PT')}</td>
                  <td>${formatCurrency(valorRecebido)}</td>
                  <td>${formatCurrency(pendingAmount)}</td>
                  <td>${recebido.metodoPagamento}</td>
                </tr>
              `;
            })
            .join('');
        })()}
      </tbody>
    </table>
    <div class="total-summary" style="text-align: right; margin-top: 10px; font-weight: bold;">
      <p>Valor Total: ${formatCurrency(parseFloat(itemToPrint.total))}</p>
      <p>Total Pago ${
        formatCurrency(   
          itemToPrint.recebidos
            .filter(r => r.numero <= receipt.numero)
            .reduce((sum, r) => sum + parseFloat(r.valorRecebido), 0)
        )
      }</p>
      <p>Saldo Pendente: ${
        formatCurrency(
          parseFloat(itemToPrint.total) - 
          itemToPrint.recebidos
            .filter(r => r.numero <= receipt.numero)
            .reduce((sum, r) => sum + parseFloat(r.valorRecebido), 0)
        )
      }</p>
    </div>
  </div>
  <div class="outstanding-balance"></div>
  <div class="comprimentos">
    <H1>com os melhores cumprimentos</H1>
  </div>
</div>
<div class="footer">
  Documento Processado por Computador / © CS ERP SaaS /Tesoureiro/Caixa : ${user || "user"}
</div>
<button class="print-btn" onclick="window.print()">Imprimir</button>
 </div>
      </body>
      </html>
    `;
  
    const previewWindow = window.open("", "_blank", "width=800,height=600");
    previewWindow?.document.write(formContent);
    previewWindow?.document.close();
  };