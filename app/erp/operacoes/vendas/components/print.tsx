import QRCode from 'qrcode';
import { DecimalMzn } from "./mzn";
import Serie from '@/app/administrador/serie/page';

export const printFormData = async (
itemToPrint?: any, printData?: any, user?: any, Empresa?: any, logo?: any, NextNumber?: any, serie?: any, iva?: number, discount?: number, total?: number, emissionDate?: string) => {

  console.log(printData);
  console.log('NextNumber:', Empresa);
  console.log('serie:', serie);

  if (!printData?.items || !Array.isArray(printData.items)) {
    console.error("Error: printData.items is missing or not an array.");
    return;
  }

  const items = printData.items;
  console.log(items)

  const subtotal = items.reduce(
    (acc: any, item: any) =>
      acc +
      parseFloat(item?.unit_price || "0") * parseFloat(item?.quantity || "0"),
    0
  );

  const totalDiscount = items.reduce(
    (acc: any, item: any) => acc + parseFloat(item?.discount || "0"),
    0
  );

  const ivaTotal = parseFloat(printData.iva_total || "0");

  // Use Empresa data where available, fallback to printData or 'N/A'
  const empresaNome = Empresa?.descricao|| "N/A";
  const empresaProvincia = Empresa?.provincia ||  "N/A";
  const empresaNumero = Empresa?.numero  || "N/A";
  const empresaEmail = Empresa?.email || "N/A";
  const empresaNuit = Empresa?.nuit || "N/A";
  const empresaBairro = Empresa?.bairro  || "N/A";
  const empresaDistrito = Empresa?.distrito  || "N/A";
  const empresaWebsite = Empresa?.website  || "N/A";
  const empresaTelefone = Empresa?.telefone1  || "N/A";
  const empresaTelefone2 = Empresa?.telefone2 || "N/A";
  const empresaBanco = Empresa?.banco || "N/A";
  const empresaNumeroConta = Empresa?.numeroConta  || "N/A";
  const empresaNib = Empresa?.nib  || "N/A";
  const empresaSwift = Empresa?.swift  || "N/A";
  const empresaIban = Empresa?.iban  || "N/A";
  const empresaNuib = Empresa?.nuib  || "N/A";
  const empresacidade = Empresa?.cidade || "N/A";

  // Generate QR Code Data
  const qrData = `
    Empresa: ${empresaNome}
    Nuit: ${empresaNuit}
    Documento: ${printData?.document_type} N.º ${printData?.document_number}
    Total: ${DecimalMzn(total)}
  `;

  let qrCodeImage = null;
  try {
    qrCodeImage = await QRCode.toDataURL(qrData);
  } catch (err) {
    console.error("Could not generate QR code", err);
    // Provide a fallback image URL or handle the error as needed.
    qrCodeImage = '/api/placeholder/100/100'; // Default placeholder
  }

  // Adicione esta função para determinar o texto do regime de IVA
  const obterTextoRegimeIva = (items: any[]) => {
    const temJusante = items.some(item => item.iva_type === 'jusante');
    const temMontante = items.some(item => item.iva_type === 'montante');
    const temIsento = items.some(item => item.iva_type === 'isento');

    if (temJusante && !temMontante && !temIsento) return "IVA em regime de Jusante";
    if (temMontante && !temJusante && !temIsento) return "IVA em regime de Montante";
    if (temIsento && !temJusante && !temMontante) return "Regime de Isenção de IVA";
    return "IVA em regime Misto";
  };

  // Add helper function to calculate base value for items with VAT included
  const calculateBaseValue = (item: any) => {
    if (item.iva_type === 'montante') {
      const totalWithVAT = parseFloat(item?.unit_price || '0') * parseFloat(item?.quantity || '0');
      const ivaRate = (parseFloat(item?.iva || '0') / 100);
      return totalWithVAT / (1 + ivaRate);
    }
    return parseFloat(item?.unit_price || '0') * parseFloat(item?.quantity || '0');
  };

  const formContent = `
  <!DOCTYPE html>
  <html>
  <head>
      <style>
          @page {
              size: A4;
              margin: 0;
          }

          body {
              width: 100%;
              height: 100%;
              margin: 0;
              padding: 0;
              background-color: #FAFAFA;
              font-family: Arial, sans-serif;
              display: flex;
              flex-direction: column;
              min-height: 100vh;
          }

          .page {
              width: 210mm;
              min-height: 297mm;
              padding: 20mm;
              margin: 10mm auto;
              background: white;
              box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
              position: relative;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
          }

          @media print {
              html, body {
                  width: 210mm;
                  height: 297mm;
              }
              .page {
                  margin: 0;
                  border: initial;
                  border-radius: initial;
                  width: initial;
                  min-height: initial;
                  box-shadow: initial;
                  background: initial;
                  page-break-after: always;
              }
                  .pagetitle{
                  font-weight: bold;
                  }
              
              /* Ensure content scales properly */
              .header, .customer-info, .invoice-details, .items-table {
                  width: 100%;
                  max-width: 100%;
              }
              
              /* Prevent unwanted page breaks */
              .items-table tr {
                  page-break-inside: avoid;
              }
              
              /* Scale images appropriately */
              .logo img, .qr-code {
                  max-width: 100%;
                  height: auto;
              }

              /* Hide print button during printing */
              .no-print {
                display: none;
              }
          }

          /* Add responsive scaling for smaller screens */
          @media screen and (max-width: 210mm) {
              .page {
                  width: 100%;
                  padding: 10mm;
                  margin: 0;
              }
              
              .header {
                  flex-direction: column;
              }
              
              .items-table {
                  font-size: 7px;
                  display: flex;
                  justify-content: space-between;
              }
          }

          .page-content {
              flex: 1;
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
          }

          .header {
              display: flex;
              justify-content: space-between;
              margin-bottom: 20px;
              width: 100%;
          }

          .left-header {
              flex: 0 0 auto;
              max-width: 40%;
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
        flex: 0 0 auto;
        text-align: justify;
        max-width: 600px;
        font-size: 8px;
        margin-top: 100px; /* Ajuste este valor conforme necessário */
        margin-left: auto;
        margin-right: auto;}

          @media print {
              .header {
                  display: flex;
                  justify-content: space-between;
                  break-inside: avoid;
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
          }

          .invoice-number {
              clear: both;
              margin: 20px 0;
              font-weight: bold;
              border-bottom: 1px solid #000;
          }

          @media print {
              .header {
                  display: flex;
                  justify-content: space-between;
                  break-inside: avoid;
              }
              
              .left-header,
              .customer-info {
                  flex: 1;
                  max-width: 50%;
              }
          }
              padding-bottom: 5px;
              font-size: 8px;
              margin-top: 10px;
          }

          .invoice-details {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 15px;
          }

          .invoice-details th,
          .invoice-details td {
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
              text-align: center;
              font-size: 8px;
          }

          .items-table td {
              padding: 4px;
              text-align: center;
              font-size: 8px;
          }

          .summary {
              display: flex;
              justify-content: space-between;
              border-top: 1px solid #ccc;
          }

          .qr-section {
              font-size: 8px;
          }

          .totals {
              width: 200px;
              border-collapse: collapse;
          }

          .totals td {
              padding: 2px;
              font-size: 8px;
          }
            .page {
                width: 210mm;
                height: 297mm;
                padding: 20mm;
                margin: 0;
                display: flex;
                flex-direction: column;
                position: relative;
            }

            .page-content {
                flex: 1;
                display: flex;
                flex-direction: column;
            }

            .items-table {
                max-height: calc(100% - 250px); /* Ajuste este valor conforme necessário */
                overflow: hidden;
            }

            .bottom-details {
                margin-top: auto;
                width: 100%;
                padding-top: 20px;
            }

            .bank-details {
                font-size: 8px;
                border-top: 1px solid #ccc;
                padding-top: 10px;
                margin-bottom: 10px;
            }

            @media print {
                .page {
                    height: 297mm;
                }
                
                .bottom-details {
                    display: block;
                    position: relative;
                    margin-top: auto;
                    visibility: visible;
                    z-index: 999;
                }
                
                .bank-details,
                .footer {
                    display: block;
                    visibility: visible;
                }
            }
          .footer {
              font-size: 8px;
              color: #666;
              border-top: 1px solid #ccc;
              padding-top: 10px;
              margin-bottom: 10px;
          }

          @media print {
              .bottom-details {
                  break-inside: avoid;
                  page-break-inside: avoid;
              }
          }          .discount-section {
              display: flex;
              font-size: 8px;
              margin: 5px 0;
          }

          .discount-section > div {
              margin-right: 20px;
          }

          .bottom-details {
              font-size: 8px;
              padding-top: 10px;
              border-top: 1px solid #ccc;
              margin-top: auto;
          }

          .qr-code {
            width: 100px; /* Ajuste o tamanho conforme necessário */
            height: 100px; /* Ajuste o tamanho conforme necessário */
            border: 2px solid #000; /* Adiciona uma borda ao QR code */
            padding: 5px; /* Adiciona um espaçamento interno */
            margin-top: 10px; /* Adiciona um espaçamento superior */
          }

          .regime-iva {
            text-align: center;
            margin-bottom: 10px;
            font-size: 8px;
            font-style: italic;
            border-top: 1px dashed #ccc;
            padding-top: 5px;
            color: #666;
          }
      </style>
  </head>
  <body>
      <div class="page">
          <div class="page-content">

              <div class="header">
                  <div class="left-header">
                      <div class="logo">
                          <img src="${logo || '/api/placeholder/120/50'}" alt="Logo da Empresa">
                      </div>
                      <div class="company-info">
                       <strong>${empresaNome}</strong><br>
                     <span>Nuit: ${empresaNuit}</span><br>
                    <span>E-mail:</span> ${empresaEmail}<br>
        
                    <span>Tel/Cel:</span> ${empresaTelefone ? empresaTelefone : 'N/A'} / ${empresaTelefone2 ? empresaTelefone2 : 'N/A'}<br>
                    <span>Website:</span> ${empresaWebsite ? empresaWebsite : ''}<br>
                    ${empresaProvincia ? empresaProvincia : ''}, ${empresacidade ? empresacidade : ''}, ${empresaBairro ? empresaBairro : ''}, ${empresaNumero ? empresaNumero : ''}<br>
                 </div>
                  </div>
                  <div class="customer-info">
                      <strong>Exmo</strong>.(s) Sr.(s)<br>
                      ${printData?.nome || "Cliente N/A"}<br>
                      ${printData?.provincia || "N/A"}<br>
                      ${printData?.distrito || "N/A"}<br>
                      ${printData?.bairro || "N/A"}<br>
                  </div>
                   </div>

                  <div class="invoice-number">
                 ${printData.document_type || "documento"} N.º ${printData?.document_number || NextNumber}/${serie || ''}
                  <span style="float: right; font-weight: normal;"></span>
              </div>

              

              <table class="invoice-details">
  <tr>
    <th>F.Pagamentos</th>
    <th>Vencimento</th>
  </tr>
  <tr>
    <td>${printData.forma_pagamento || "N/A"}</td>
    <td>
      ${(() => {
        try {
          const dt = new Date(emissionDate || printData?.emission_date);
          if (isNaN(dt.getTime())) {
            return 'N/A';
          }
          dt.setDate(dt.getDate() + 30); // Add 30 days
          return dt.toLocaleDateString('pt-PT'); // Format as dd/mm/yyyy
        } catch (error) {
          console.error('Error calculating due date:', error);
          return 'N/A';
        }
      })()}
    </td>
  </tr>
  <tr>
    <th>V/NUIT</th>
    <th>Requisição</th>
    <th>Moeda</th>
    <th>Câmbio</th>
    <th>Data</th>
  </tr>
  <tr>
    <td>${printData?.nuit || "N/A"}</td>
    <td>${printData?.loading_location || "N/A"}</td>
    <td>MT</td>
    <td>1.00</td>
    <td>${new Date(emissionDate || printData?.emission_date).toLocaleDateString('pt-PT') || 'N/A'}</td>
  </tr>
</table>

              <table class="items-table">
                  <tr>
                      <th>Artigo</th>
                      <th>Descrição</th>
                      <th>Qtd.</th>
                      <th>UN.</th>
                      <th>Pr. Unitário</th>
                      <th>Desc.</th>
                      <th>IVA</th>
                      <th></th>
                      <th style="text-align:right">Valor</th>
                  </tr>
                  ${items.map((item: any) => {
                    const baseValue = calculateBaseValue(item);
                    const displayPrice = item.iva_type === 'montante' 
                      ? baseValue / parseFloat(item?.quantity || '1')
                      : parseFloat(item?.unit_price || '0');
                      
                    return `
                      <tr>
                        <td>${item?.code || "N/A"}</td>
                        <td>${item?.descricao || "N/A"}</td>
                        <td>${parseFloat(item?.quantity).toLocaleString()}</td>
                        <td>${item?.medida || "UN"}</td>
                        <td>${DecimalMzn(displayPrice)}</td>
                        <td>${item?.discount || '0'}%</td>
                        <td>${item?.iva || '0'}%</td>
                        <td></td>
                        <td style="text-align:right">${DecimalMzn(baseValue)}</td>
                      </tr>
                    `;
                  }).join('')}
              </table>

              <div class="summary mt-32">
                  <div class="qr-section">
                      
                     <img src="${qrCodeImage}" alt="QR Code" class="qr-code">
                  </div>
                  <table class="totals">
                      <tr>
                          <td>Mercadorias/Serviços</td>
                          <td align="right">${DecimalMzn(
                            items.reduce((acc: number, item: any) => acc + calculateBaseValue(item), 0)
                          )}</td>
                      </tr>
                      <tr>
                          <td class=" page_title">Desconto Comercial</td>
                          <td align="right">${DecimalMzn(discount)}</td>
                      </tr>
                      <tr>
                          <td class=" page_title">Outros Serviços</td>
                          <td align="right">0.00</td>
                      </tr>
                      <tr>
                          <td class=" page_title">Adiantamentos</td>
                          <td align="right">0.00</td>
                      </tr>
                      <tr>
                          <td class=" page_title">IVA</td>
                          <td align="right">${DecimalMzn(iva)}</td>     
                      </tr>
                      <tr>
                          <td class=" page_title">Acerto</td>
                          <td align="right">0.00</td>
                      </tr>
                      <tr style="font-weight: bold;">
                          <td>Total ( MT )</td>
                          <td align="right">${DecimalMzn(total)}</td>
                      </tr>
                  </table>
              </div>
          </div>

          <div class="bottom-details">
            <div class="regime-iva">
                ${obterTextoRegimeIva(items)}
            </div>
            <div class="bank-details font-bold">
                <i>Detalhes Bancários</i> :<br> <br>
                <strong>Banco:</strong> ${empresaBanco}<br>
                <strong>Conta</strong> ${empresaNumeroConta}<br>
                <strong>NIB:</strong> ${empresaNib}<br>
                <strong>SWIFT:</strong> ${empresaSwift}<br>
                <strong>IBAN:</strong> ${empresaIban}<br>
                <strong>NUIB:</strong> ${empresaNuib}<br>
            </div>

            <div class="footer">
                Documento Processado por Computador / © CS ERP SaaS / Utilizador: ${user}
            </div>
          </div>

           <button class="print-btn no-print" onclick="window.print()">Imprimir</button>
      </div>
  </body>
  </html>
`;

  const previewWindow = window.open("", "_blank", "width=595,height=842");

  // CSS atualizado
  const styles = `
  @media screen {
      body {
          transform: scale(0.7);
          transform-origin: top left;
      }
    
      .page {
          width: 210mm;
          height: 297mm;
          margin: 0;
          padding: 20mm;
          overflow: hidden;
      }
  }

  @media print {
      body {
          transform: none;
      }
    
      .page {
          width: 210mm;
          height: 297mm;
          margin: 0;
          padding: 20mm;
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
  }

  .regime-iva {
    text-align: center;
    margin-bottom: 10px;
    font-size: 8px;
    font-style: italic;
    border-top: 1px dashed #ccc;
    padding-top: 5px;
    color: #666;
  }
  `;

  previewWindow?.document.write(formContent);
  previewWindow?.document.close();
};