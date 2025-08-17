export const generatePrintContent = (documentType: string, documentNumber: number | null, data: any[], total: number,selectedCurrency:any) => {
    const formattedDataRows = data.map((item) => `
    <tr class="text-center hover:bg-gray-100 transition-colors">
        <td class="border px-2 py-1 text-xs">${item.description}</td>
        <td class="border px-2 py-1 text-xs">${item.warehouse}</td>
        <td class="border px-2 py-1 text-xs">${item.lot}</td>
        <td class="border px-2 py-1 text-xs">${item.quantity}</td>
        <td class="border px-2 py-1 text-xs">${Number(item.purchaseValue).toFixed(2)}</td>
        <td class="border px-2 py-1 text-xs">${item.unit}</td>
    </tr>
`).join('');

  return `
  <html>
      <head>
          <script src="https://cdn.tailwindcss.com"></script>
          <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css" rel="stylesheet"/>
          <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet"/>
          <style>
              body {
                  font-family: 'Roboto', sans-serif;
              }
          </style>
      </head>
      <body class="bg-gray-100 text-md">
          <div class="max-w-4xl mx-auto bg-white p-6 rounded-lg"> <!-- Removido a sombra -->
              <div class="flex justify-between items-start mb-6">
                  <div>
                      <img alt="Company Logo" class="mb-4" height="150" src="/login.png" width="150"/>
                      <p class="font-bold text-lg text-blue-700">Nova Base, Lda</p> <!-- Tom mais forte -->
                      <p class="text-sm">Av.undefined</p>
                      <p class="text-sm">Tel.:undefined</p>
                      <p class="text-sm">Cel.: undefined</p>
                      <p class="text-sm">E-mail: undefined</p>
                      <p class="text-sm">undefined</p>
                      <p class="text-sm">NUIT: undefined</p>
                  </div>
                  <div class="text-right">
                      <p class="font-bold text-sm text-blue-700">Destinatário:</p> <!-- Tom mais forte -->
                      <p class="text-sm">Nome do destinatario</p>
                      <p class="text-sm">Avenida </p>
                      <p class="text-sm">Cidade </p>
                  </div>
              </div>
              <div class="text-right mb-4 text-xs text-red-600">
                  <p>Pág. 1/1</p>
              </div>
              <div class="mb-4">
                  <p class="font-bold text-xs text-green-700">Tipo de Documento:</p> <!-- Tom mais forte -->
                  <h1 class="font-bold text-xl"> ${documentType} ${documentNumber}</h1>
              </div>
              <div class="border-b mb-4 pb-2">
                  <div class="flex justify-between text-sm">
                      <div>
                          <p class="font-bold text-blue-700">V.N.º Contrib.</p> <!-- Tom mais forte -->
                          <p>400003912</p>
                      </div>
                      <div>
                          <p class="font-bold text-blue-700">Data do Documento:</p> <!-- Tom mais forte -->
                          <p>${new Date().toLocaleDateString()}</p>
                      </div>
                      <div>
                          <p class="font-bold text-blue-700">Moeda:</p> <!-- Tom mais forte -->
                          <p>${selectedCurrency}</p>
                      </div>
                      <div>
                          <p class="font-bold text-blue-700">Entidade:</p> <!-- Tom mais forte -->
                          <p>2056</p>
                      </div>
                  </div>
              </div>
              <div class="mb-4 text-sm">
                  <p>Através do(s) seguinte(s) meio(s), no valor total de <span class="font-bold">${total.toFixed(2)}</span> (${total.toLocaleString('pt-BR', { style: 'currency', currency: 'MZN' })}).</p>
              </div>
              <div class="mb-4 text-sm">
                  <p>Para pagamento do(s) seguinte(s) documento(s):</p>
              </div>
              <table class="min-w-full border-collapse border border-gray-300 mb-4">
                  <thead>
                      <tr class="bg-gray-200">
                          <th class="border px-2 py-1 text-xs font-bold text-blue-700">Movimento</th> <!-- Tom mais forte -->
                          <th class="border px-2 py-1 text-xs font-bold text-blue-700">Número</th> <!-- Tom mais forte -->
                          <th class="border px-2 py-1 text-xs font-bold text-blue-700">Descrição</th> <!-- Tom mais forte -->
                          <th class="border px-2 py-1 text-xs font-bold text-blue-700">Balclo</th> <!-- Tom mais forte -->
                          <th class="border px-2 py-1 text-xs font-bold text-blue-700">Valor</th> <!-- Tom mais forte -->
                          <th class="border px-2 py-1 text-xs font-bold text-blue-700">Unidade</th> <!-- Tom mais forte -->
                      </tr>
                  </thead>
                  <tbody>
                      ${formattedDataRows}
                  </tbody>
              </table>
              <div class="flex justify-between mb-4 text-sm">
                  <div>
                      <p class="font-bold">Total Recebido (MT)</p>
                  </div>
                  <div>
                      <p class="font-bold text-lg">${total.toFixed(2)}</p>
                  </div>
              </div>
              <div class="mb-4 text-sm">
                  <p>________</p>
              </div>
              <div class="flex justify-between text-sm">
                  <div>
                      <p>Respeitosos Cumprimentos,</p>
                  </div>
                  <div class="text-right">
                      <p>User ERP:</p>
                      <p>_____</p>
                  </div>
              </div>
          </div>
      </body>
  </html>
  `;
};