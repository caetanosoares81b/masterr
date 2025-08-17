import { Empresa } from "@/components/types/companyType";

export const printFormData = (data: any, printData: Empresa | undefined, user: string | null, logo: string | null) => {
  console.log(logo);
  
  const formContent = `
  <html>
    <head>
      <title>Relatório do Artigo</title>
      <style>
        @page {
          size: A4;
          margin: 1cm;
        }
        body {
          font-family: 'Arial', sans-serif;
          color: #333;
          background-color: #fff;
          margin: 0;
          padding: 0;
          font-size: 8px;
          line-height: 1.3;
        }
        .container {
          padding: 5mm;
          background-color: #fff;
          border: 1px solid #ddd;
          border-radius: 0;
          margin: 10px auto;
          max-width: 800px;
          box-sizing: border-box;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
        }
        .company-info {
          font-size: 8px;
          color: #333;
        }
        .company-logo img {
          max-height: 60px;
        }
        .section-title {
          font-size: 10px;
          font-weight: bold;
          color: #333;
          margin-top: 15px;
          margin-bottom: 5px;
          text-transform: uppercase;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 10px;
        }
        table th, table td {
          border: 1px solid #ddd;
          padding: 5px;
          text-align: left;
          font-size: 8px;
        }
        table th {
          background-color: #f0f0f0;
          color: #333;
          text-transform: uppercase;
          font-weight: bold;
        }
        table tr:nth-child(even) {
          background-color: #fff;
        }
        table td {
          color: #555;
        }
        .footer {
          text-align: center;
          font-size: 8px;
          color: #777;
          margin-top: 10px;
          padding-top: 5px;
          border-top: 1px solid #ddd;
          position: fixed;
          bottom: 0;
          left: 0;
          width: 100%;
          box-sizing: border-box;
        }
        a {
          color: #007bff;
          text-decoration: none;
        }
        a:hover {
          text-decoration: underline;
        }
        .company-logo img {
            max-height: 60px;
        }
      }
    </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="company-info">
            <p><strong>${printData?.descricao}</strong></p>
            <p>${printData?.morada}, ${printData?.cidade}, ${printData?.bairro}</p>
            <p><strong>Telefone:</strong> ${printData?.numero}</p>
            <p><strong>Email:</strong> <a href="http://${printData?.email}" target="_blank">${printData?.email}</a></p>
          </div>
          <div class="company-logo">
            <img src="${logo}" alt="Logo da Empresa" />
          </div>
        </div>

        
          <div class="section-title">Informações Gerais</div>
          <table>
            <thead>
                <tr>
                 <th>Código</th>
                 <th>Descrição</th>
                 <th>Tipo de Artigo</th>
                 <th>Medida</th>
                </tr>
            </thead>
            <tbody>
               <tr>
                <td>${data.codigo}</td>
                <td>${data.descricao}</td>
                <td>${data.tipo_artigo}</td>
                <td>${data.medida}</td>
               </tr>
            </tbody>
          </table>
       

          
          <div class="section-title">Preços</div>
          <table>
           <thead>
              <tr>
               <th>Preço de Venda</th>
               <th>Preço de Compra</th>
              </tr>
           </thead>
           <tbody>
              <tr>
               <td>${data.preco_venda}</td>
               <td>${data.preco_compra}</td>
              </tr>
           </tbody>
          </table>
      

         
          <div class="section-title">Estoque</div>
          <table>
           <thead>
            <tr>
              <th>Estoque Mínimo</th>
              <th>Estoque Máximo</th>
              <th>Estoque para Reposição</th>
            </tr>
           </thead>
           <tbody>
          <th>${data.estoque_minimo || 'N/A'}</th>
          <th>${data.estoque_maximo || 'N/A'}</th>
          <th>${data.estoque_reposicao || 'N/A'}</th>
           </tbody>
          </table>
           <tbody>
           
           </tbody>
          </table>
        

        
          <div class="section-title">Lote</div>
          <table>
           <thead>
            <tr>
              <th>Data do Lote</th>
              <th>Descrição do Lote</th>
            </tr>
           </thead>
           <tbody>
           <th>${data.data_lote || 'N/A'}</th>
           <th>${data.descricao_lote || 'N/A'}</th>
            
           </tbody>
          </table>
       

       
      </div>
      <div class="footer">
          <p>Emitido por: ${printData?.descricao}</p>
          <p><strong>Usuário:</strong> ${user}</p>
        </div>
      <script>
        window.print();
      </script>
    </body>
  </html>
  `;

  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.write(formContent);
    printWindow.document.close();
    // Optional: Add event listener to close window after printing
    printWindow.onafterprint = function() {
      printWindow.close();
    };
  }
};

export const printAllFormData = (
  articles: any[],
  printData: Empresa | undefined,
  user: string | null,
  logo: string | null
) => {
  // Ordena os artigos de forma crescente com base no campo "codigo"
  const sortedArticles = articles.sort((a, b) => {
    // Se "codigo" for numérico, use a comparação numérica;
    // Caso seja string, use localeCompare.
    if (!isNaN(a.codigo) && !isNaN(b.codigo)) {
      return Number(a.codigo) - Number(b.codigo);
    }
    return String(a.codigo).localeCompare(String(b.codigo));
  });

  const formContent = `
  <html>
    <head>
      <title>Relatório de Artigos</title>
      <style>
        @page {
          size: A4;
          margin: 1cm;
        }
        body {
          font-family: 'Arial', sans-serif;
          color: #333;
          background-color: #fff;
          margin: 0;
          padding: 0;
          font-size: 8px;
          line-height: 1.3;
        }
        .container {
          padding: 5mm;
          background-color: #fff;
          border: 1px solid #ddd;
          border-radius: 0;
          margin: 10px auto;
          max-width: 800px;
          box-sizing: border-box;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
        }
        .company-info {
          font-size: 8px;
          color: #333;
        }
        .company-logo img {
          max-height: 60px;
        }
        .section-title {
          font-size: 10px;
          font-weight: bold;
          color: #333;
          margin-top: 15px;
          margin-bottom: 5px;
          text-transform: uppercase;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 10px;
        }
        table th, table td {
          border: 1px solid #ddd;
          padding: 5px;
          text-align: left;
          font-size: 8px;
        }
        table th {
          background-color: #f0f0f0;
          color: #333;
          text-transform: uppercase;
          font-weight: bold;
        }
        table tr:nth-child(even) {
          background-color: #fff;
        }
        table td {
          color: #555;
        }
        .footer {
          text-align: center;
          font-size: 8px;
          color: #777;
          margin-top: 10px;
          padding-top: 5px;
          border-top: 1px solid #ddd;
          position: fixed;
          bottom: 0;
          left: 0;
          width: 100%;
          box-sizing: border-box;
        }
        a {
          color: #007bff;
          text-decoration: none;
        }
        a:hover {
          text-decoration: underline;
        }
        .company-logo img {
          max-height: 60px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="company-info">
            <p><strong>${printData?.descricao}</strong></p>
            <p>${printData?.morada}, ${printData?.cidade}, ${printData?.bairro}</p>
            <p><strong>Telefone:</strong> ${printData?.numero}</p>
            <p><strong>Email:</strong> <a href="http://${printData?.email}" target="_blank">${printData?.email}</a></p>
          </div>
          <div class="company-logo">
            <img src="${logo}" alt="Logo da Empresa" />
          </div>
        </div>

        <div class="section-title">Relatório de Artigos</div>
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Descrição</th>
              <th>Preço de Venda</th>
              <th>Preço de Compra</th>
              <th>Unidade de Medida</th>
              <th>Estoque</th>
              <th>Lote</th>
            </tr>
          </thead>
          <tbody>
            ${sortedArticles
              .map(article => `
                <tr>
                  <td>${article.codigo || 'N/A'}</td>
                  <td>${article.descricao || 'N/A'}</td>
                  <td>${article.preco_venda || 'N/A'}</td>
                  <td>${article.preco_compra || 'N/A'}</td>
                  <td>${article.unidade_medida || 'N/A'}</td>
                  <td>${article.estoque_reposicao || 'N/A'}</td>
                  <td>${article.descricao_lote || 'N/A'}</td>
                </tr>
              `)
              .join('')}
          </tbody>
        </table>
      </div>
      <div class="footer">
        <p>Emitido por: ${printData?.descricao}</p>
        <p><strong>Usuário:</strong> ${user}</p>
      </div>
      <script>
        // Add delay to ensure content is loaded before printing
        setTimeout(() => {
          window.print();
        }, 500);
      </script>
    </body>
  </html>
  `;

  // Open in new window with specific settings
  const printWindow = window.open('', '_blank', 'width=800,height=600,toolbar=0,scrollbars=1,status=0');
  
  if (printWindow) {
    try {
      // Write content to the new window
      printWindow.document.write(formContent);
      printWindow.document.close();

      // Add event listeners for printing
      printWindow.onload = function() {
        // Trigger print after content is loaded
        printWindow.focus(); // Ensure window has focus
      };

      // Handle print completion
      printWindow.onafterprint = function() {
        printWindow.close();
      };

    } catch (error) {
      console.error('Error printing:', error);
      printWindow.close();
    }
  }
};