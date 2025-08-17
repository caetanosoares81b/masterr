import { Empresa } from "@/components/types/companyType";

export const printFormData = (itemToPrint: any, dataToPrint: any, user: string | null, printData: Empresa | undefined) => {
  // Certifique-se de que itemToPrint é um array
  const items = Array.isArray(itemToPrint) ? itemToPrint : [itemToPrint];
 
 console.log("****************************")
  console.log(itemToPrint); // Garante que itemToPrint seja um array
console.log(printData)

  // Cálculos
  const subtotal = items.reduce((acc: any, item: any) => acc + (item.unitPrice_price * item.quantity - item.discount), 0);
  const iva = subtotal * 0.10;  // Supondo 10% de IVA
  const total = subtotal + iva;

  const formContent = `
    <html>
      <head>
        <title>${dataToPrint.documentType} - ${dataToPrint.documentNumber}</title>
        <style>
          @page {
            size: A4;
            margin: 2cm;
          }

          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f9f9f9;
            color: #333;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            line-height: 1.6;
          }

          .container {
            width: 100%;
            padding: 20px;
            box-sizing: border-box;
          }

          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            width: 100%;
            border-bottom: 2px solid #ccc;
            padding-bottom: 20px;
          }

          .company-info {
            font-size: 14px;
            color: #333;
            max-width: 50%;
            line-height: 1.5;
          }

          .company-info p {
            margin: 5px 0;
          }

          .company-info a {
            color: #1a73e8;
            text-decoration: none;
          }

          .company-logo img {
            max-width: 150px;
            height: auto;
            margin-left: auto;
          }

          .invoice-details {
            text-align: right;
            font-size: 14px;
            margin-top: 10px;
          }

          .invoice-details p {
            margin: 5px 0;
          }

          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }

          .items-table th, .items-table td {
            padding: 12px;
            text-align: left;
            font-size: 14px;
          }

          .items-table th {
            background-color: #34495e;
            color: white;
            font-weight: normal;
          }

          .items-table td {
            background-color: #f9f9f9;
          }

          .items-table tr:nth-child(odd) td {
            background-color: #f4f4f9;
          }

          .items-table tr:nth-child(even) td {
            background-color: #e9e9e9;
          }

          .footer {
            text-align: center;
            margin-top: 40px;
            padding: 10px;
            background-color: #34495e;
            color: white;
            font-size: 12px;
            position: absolute;
            bottom: 20px;
            width: 100%;
            box-sizing: border-box;
          }

          .footer p {
            margin: 5px 0;
          }

          .footer .user-info {
            text-align: right;
            font-size: 12px;
            margin-top: 10px;
          }

          .totals {
            display: flex;
            justify-content: space-between;
            margin-top: 30px;
            font-size: 14px;
          }

          .totals div {
            width: 30%;
          }

          .totals div:nth-child(odd) {
            background-color: #f4f4f9;
          }

          .totals div:nth-child(even) {
            background-color: #e9e9e9;
          }

          .payment-details {
            margin-top: 30px;
            font-size: 14px;
          }

          .payment-details p {
            margin: 5px 0;
          }

          .payment-info {
            font-size: 14px;
            margin-top: 10px;
          }

          .observations {
            margin-top: 30px;
            padding: 20px;
            background-color: #2c3e50;
            color: white;
            font-size: 14px;
            border-radius: 8px;
          }

          .observations p {
            margin: 5px 0;
          }

          @media print {
            body {
              font-size: 12pt;
              color: #000;
              background-color: white;
            }

            .container {
              padding: 10px;
              width: 100%;
              max-width: 800px;
              margin: 0 auto;
            }

            .header {
              margin-bottom: 20px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }

            .company-info {
              font-size: 12pt;
              color: #333;
              max-width: 50%;
            }

            .company-info a {
              text-decoration: none;
              color: #1a73e8;
            }

            .company-logo img {
              max-width: 150px;
              height: auto;
            }

            .invoice-details {
              text-align: right;
              font-size: 12pt;
            }

            .items-table {
              border: 1px solid #ddd;
              border-collapse: collapse;
              background-color: #fff;
              width: 100%;
              margin-top: 20px;
            }

            .items-table th, .items-table td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: left;
              font-size: 12pt;
            }

            .items-table th {
              background-color: #34495e;
              color: white;
            }

            .items-table td {
              background-color: #f9f9f9;
            }

            .footer {
              position: fixed;
              bottom: 0;
              width: 100%;
              padding: 10px;
              background-color: #34495e;
              color: white;
              font-size: 12px;
              box-sizing: border-box;
            }
             .detalhes {
  display: flex;
  justify-content: space-between;
  gap: 100px; /* Espaçamento entre os itens */
  width: 100%;
  border-top: 1px solid #ccc; /* Borda superior */
  border-bottom: 1px solid #ccc; /* Borda inferior */
  padding: 10px 0; /* Espaçamento interno opcional */
}

            .footer .user-info {
              text-align: right;
              font-size: 10pt;
              margin-top: 10px;
              color: #bbb;
            }
          }
        </style>
      </head>
      <body>
  <div class="container">
    <!-- Cabeçalho -->
    <div class="header">
      <div class="company-info">
        <p><strong>${printData?.descricao          || 'Nome da Empresa'}</strong></p>
        <p><strong>Endereço:</strong> ${printData?.bairro || 'Rua Exemplo, 123'}</p>
       
        <p><strong>Website:</strong> <a href="mailto:${dataToPrint?.email || 'contato@empresa.com'}" target="_blank">${dataToPrint?.email || 'contato@empresa.com'}</a></p>
      </div>
      <div class="company-logo">
        <img src="${printData?.logotipoUrl || 'logo.png'}" alt="Logo da Empresa" />
      </div>
    </div>

    <!-- Detalhes da Fatura -->
    <div class="invoice-details">
      <p><strong>Fatura Número:</strong> ${dataToPrint.documentNumber|| '000001'}</p>
      <p><strong>Data de Emissão:</strong> ${new Date(dataToPrint.emissionDate).toLocaleDateString()}</p>
      <p><strong>Fornecedor:</strong> ${dataToPrint?.supplierName|| 'Nome do Cliente'}</p>
      <p><strong>Condição de Pagamento:</strong> ${dataToPrint.supplierPaymentType        || 'À Vista'}</p>
    </div>

    <!-- Tabela de Itens -->
    <table class="items-table">
      <thead>
        <tr>
          <th>Código</th>
          <th>Descrição</th>
          <th>Quantidade</th>
          <th>Preço unitPriceário</th>
          <th>IVA (%)</th>
          <th>discounto (%)</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${items.map((item: { code : string; descricao: string; quantity: number; unitPrice: number; iva: number; discount: number; }) => {
          const subtotal = item.unitPrice * item.quantity;
          const discountAmount = subtotal * (item.discount / 100);
          const ivaAmount = (subtotal - discountAmount) * (item.iva / 100);
          const total = subtotal - discountAmount + ivaAmount;

          console.log(item)

          return `
            <tr>
              <td>${item.code}</td>
              <td>${item.descricao}</td>
              <td>${item.quantity}</td>
              <td>${item.unitPrice}</td>
              <td>${item.iva}</td>
              <td>${item.discount}</td>
              <td>${total.toFixed(2)}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>

    <!-- Totais -->
    <div class="totals">
      ${(() => {
        let subtotal = 0;
        let totalIVA = 0;
        let total = 0;

        items.forEach((item: {
          unitPrice: number; quantity: number;  iva: number; discount: number; 
}) => {
          // Calcula o subtotal do item (preço unitPriceário x quantidade)
          const itemSubtotal = item.unitPrice * item.quantity;
        
          // Calcula o valor do discounto (percentual aplicado sobre o subtotal)
          const itemdiscount = itemSubtotal * (item.discount / 100);
        
          // Calcula o IVA com base no subtotal após discounto
          const itemIVA = (itemSubtotal - itemdiscount) * (item.iva / 100);
        
          // Atualiza os valores totais
          subtotal += itemSubtotal; // Soma o subtotal sem discounto
          totalIVA += itemIVA;      // Soma o IVA de todos os itens
          total += itemSubtotal - itemdiscount + itemIVA; // Soma o total final considerando discountos e IVA
        });
        

        return `
          <div><strong>Subtotal:</strong> ${subtotal.toFixed(2)}</div>
          <div><strong>IVA Total:</strong> ${totalIVA.toFixed(2)}</div>
          <div><strong>Total:</strong> ${total.toFixed(2)}</div>
        `;
      })()}
    </div>

    <!-- Detalhes de Pagamento -->
<div class=" detalhes">
    <div class="payment-details">
      <p><strong>Dados Bancários:</strong></p>
      <p><strong>Banco:</strong> ${printData?.banco}</p>
      <p><strong>Conta:</strong>${printData?.numeroConta}</p>
      <p><strong>SWIFT:</strong> ${printData?.iban}</p>
    </div>

    <div class="payment-details">
      <p><strong>Dados Bancários do Fornecedor:</strong></p>
      <p><strong>Banco:</strong> ${dataToPrint?.supplierBankName || ''}</p>
      <p><strong>Conta:</strong>${dataToPrint?.supplierAccountNumber || ""}</p>
      <p><strong>NIB:</strong> ${dataToPrint?.supplierNuit || ""}</p>
    </div>

    </div>

    <!-- Observações -->
    <div class="observations">
      <p><strong>Observações:</strong></p>
      <p>Por favor, realize o pagamento até a data de vencimento indicada.</p>
    </div>

    <!-- Rodapé -->
    <div class="footer">
      <p>&copy; 2024 ${printData?.descricao || 'Nome da Empresa'}. Todos os direitos reservados.</p>
      <div class="user-info">
        <p>Gerado por: ${user || 'Nome do Usuário'}</p>
        <p>Data: ${new Date().toLocaleDateString()}</p>
      </div>
    </div>
  </div>
</body>
    </html>
  `;
  
  // Criação do iframe de impressão
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.width = '0px';
  iframe.style.height = '0px';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  doc?.open();
  doc?.write(formContent);
  doc?.close();

  // Imprimir conteúdo
  iframe.contentWindow?.focus();
  iframe.contentWindow?.print();
};
