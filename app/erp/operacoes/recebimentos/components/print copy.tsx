import { Empresa } from "@/components/types/companyType";

export const previewFormData = (
  itemToPrint: any,
  printData: Empresa | undefined
) => {
  const items = Array.isArray(itemToPrint.items) ? itemToPrint.items : [itemToPrint.items];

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

  const ivaTotal = parseFloat(itemToPrint.ivaTotal || "0");
  const total = subtotal + ivaTotal;
  
  const valorAtribuido = subtotal - (parseFloat(itemToPrint.descontoTotal || "0"));
  const valorDesconto = parseFloat(itemToPrint.descontoTotal || "0");
  const valorRetencao = parseFloat(itemToPrint.retencaoTotal || "0");
  const valorPendente = total - valorAtribuido - valorRetencao;

  const formContent = `
    <html lang="pt">
    <head>
      <meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Pré-visualização - Factura</title>
      <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
      <style>
        @page {
          size: A4;
          margin: 0;
        }
        body {
          font-family: 'Arial', sans-serif;
          margin: 0;
          padding: 0;
          background-color: #f3f4f6;
        }
        .a4 {
          width: 210mm;
          height: 297mm;
          margin: auto;
          padding: 20mm;
          background: white;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }
          th, td {
  padding: 8px;
  text-align: left;
  font-size: 11px; /* Definindo o tamanho da fonte para as células da tabela */
}

h1, p {
  font-size: 11px; /* Ajustando o tamanho da fonte de títulos e parágrafos */
}

footer p {
  font-size: 11px; /* Ajustando o tamanho da fonte no rodapé */
}

.text-sm {
  font-size: 11px; /* Ajustando a fonte do texto pequeno */
}

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 16px;
        }
        th, td {
          padding: 8px;
          text-align: left;
        }
        th {
          background-color: #f5f5f5;
          font-weight: bold;
        }
        .header {
          border-bottom: 2px solid #333;
          margin-bottom: 16px;
          padding-bottom: 8px;
        }
        .footer {
          border-top: 2px solid #333;
          margin-top: 16px;
          padding-top: 8px;
        }
        .line {
          border-top: 1px solid #ccc;
          margin: 16px 0;
        }
        .text-center {
          text-align: center;
        }
        .text-right {
          text-align: right;
        }
        .font-bold {
          font-weight: bold;
        }
        .text-xl {
          font-size: 1.25rem;
        }
        .mt-8 {
          margin-top: 32px;
        }
        .text-dark-blue {
          color: #003366;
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
        /* Ocultar o botão de imprimir na impressão */
        @media print {
          .print-btn {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="a4">
        <!-- Header Section -->
        <header class="header">
          <div class="flex justify-between items-start">
            <div>
              <img src="${printData?.logotipoUrl || 'Logo Não Definido'}" alt="Logo da Empresa" width="120" />
              <p>${printData?.descricao || "Nome da Empresa Não Definido"}</p>
              <p>${printData?.provincia || "Endereço Não Definido"}</p>
              <p>${printData?.numero || "Contatos Não Definidos"}</p>
              <p>${printData?.email || "Email Não Definido"}</p>
              <p>${printData?.nuit || "Nuit Não Definido"}</p>
            </div>
            <div class="text-right">
              <p>Exmo.(s) Sr.(s)</p>
              <p>${itemToPrint?.nome || "Cliente Não Definido"}</p>
              <p>${itemToPrint?.provincia || "Província Não Definida"}</p>
              <p>${itemToPrint?.distrito || "Distrito Não Definido"}</p>
              <p>${itemToPrint?.bairro || "Bairro Não Definido"}</p>
            </div>
          </div>
        </header>

        <!-- Invoice Section -->
        <section>
          <h1 class="text-xl font-bold text-center text-dark-blue">RECIBO  N.º ${itemToPrint?.document_number || "Número Não Definido"}</h1>
        </section>

        <!-- Document Details Section -->
        <section>
          <table>
            <thead>
              <tr>
                <th>Documento</th>
                <th>Série</th>
                <th>Moeda</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${itemToPrint?.document_type}</td>
                <td>${itemToPrint?.series_id}</td>
                <td>MT</td>
                <td>${new Date(itemToPrint?.emission_date).toLocaleDateString()}</td>
              </tr>
              <tr>
                <td>Condição de Pagamento</td>
                <td>Forma de Pagamento</td>
                <td>Total Recebido</td>
                <td>Status do Pagamento</td>
              </tr>
              <tr>
                <td>${itemToPrint?.payment_condition}</td>
                <td>${itemToPrint?.forma_pagamento}</td>
                <td>${formatCurrency(itemToPrint?.totalRecebido)}</td>
                <td>${itemToPrint?.statusPagamento}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <div class="line">
       
        </div>
<p> Para pagamento do(s) seguinte(s) documento(s):</p>
        <!-- Items Section -->
        <section class="mt-8">
          <table>
            <thead>
              <tr>
              <th>Documento</th>
                <th>Nr. doc </th>
                <th>Valor Atribuído</th>
                <th>Valor Desconto</th>
          
                <th>Valor Pendente</th>
             
                <th>IVA</th>
                 <th>Total</th>
              </tr>
            </thead>
            <tbody>
             
                    <tr>
                   <td> ${itemToPrint?.document_type}</td>
                      <td>${itemToPrint?.document_number || "Número Não Definido"}</td>
                      <td>${formatCurrency(valorAtribuido)}</td>
                      <td>${formatCurrency(valorDesconto)}</td>
                    
                      <td>${formatCurrency(valorPendente)}</td>
                       <td>${formatCurrency(ivaTotal)}</td>
                      <td>${formatCurrency(total)}</td>
                    </tr>
                  
              
             
            </tbody>
          </table>
        </section>

        <div class="line"></div>

        <!-- Footer Section -->
        <footer class="footer flex justify-between items-start mt-8">
          <div>
            <p class="font-bold">Banco: ${printData?.banco || "Não Definido"}</p>
            <p class="font-bold">Conta nº: ${printData?.numeroConta || "Não Definido"}</p>
            <p class="font-bold">NIB: ${printData?.nib || "Não Definido"}</p>
          </div>
          <div class="text-center">
            <p class="text-sm mt-4">Documento Processado por Computador / © CS ERP SaaS ${new Date().getFullYear()}</p>
          </div>
        </footer>

        <!-- Print Button -->
        <button class="print-btn" onclick="window.print()">Imprimir</button>
      </div>
    </body>
    </html>
  `;

  const previewWindow = window.open("", "_blank", "width=800,height=600");
  previewWindow?.document.write(formContent);
  previewWindow?.document.close();
};
