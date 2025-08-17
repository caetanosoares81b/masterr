import { Empresa } from "@/components/types/companyType";

export const printFormData = (data: any, printData: Empresa | undefined, user: string | null, logo: string | null) => {
  console.log(data, printData);

  // Gera o conteúdo HTML com os dados do formulário, dados do usuário logado e dados da empresa
  const formContent = `
      <html>
        <head>
          <title>Impressão dos Dados do Formulário</title>
          <style>
            @page {
              size: A4;
              margin: 1cm; /* Margem reduzida para otimizar o espaço */
            }
  
            body {
              font-family: 'Arial', sans-serif;
              margin: 0;
              padding: 0;
              background-color: #fff; /* Fundo branco para impressão profissional */
              color: #333;
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
              line-height: 1.4; /* Espaçamento entre linhas ajustado */
              font-size: 8px;
            }
  
            .container {
              width: 100%;
              padding: 5mm; /* Ajuste do preenchimento */
              box-sizing: border-box;
            }
  
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 10px; /* Redução da margem inferior */
              width: 100%;
              border-bottom: 1px solid #ddd; /* Linha sutil abaixo do cabeçalho */
              padding-bottom: 5px;
            }
  
            .company-info {
              font-size: 8px;
              color: #333;
              max-width: 50%;
              line-height: 1.3;
            }
  
            .company-info p {
              margin: 3px 0; /* Redução da margem */
            }
  
            .company-info a {
              color: #1a73e8;
              text-decoration: none;
            }
  
            .company-logo img {
              max-width: 100px; /* Logo um pouco menor */
              height: auto;
              margin-left: auto;
            }
  
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px; /* Redução da margem superior */
              border: 1px solid #ddd;
              border-radius: 0; /* Remove bordas arredondadas */
              table-layout: fixed;
              background-color: #fff;
            }
  
            table th, table td {
              border: 1px solid #ddd;
              padding: 8px; /* Ajuste do preenchimento */
              text-align: left;
              font-size: 8px;
            }
  
            table th {
              background-color: #f0f0f0; /* Cinza claro para cabeçalho */
              color: #333; /* Cor do texto escura */
              font-weight: bold; /* Fonte em negrito */
              text-transform: uppercase;
            }
  
            table td {
              background-color: #fff;
            }
  
            table td strong {
              color: #333;
            }
  
            .footer {
              text-align: center;
              padding: 5px; /* Redução do preenchimento */
              background-color: #f0f0f0; /* Cinza claro para o fundo */
              color: #777; /* Cor do texto mais clara */
              font-size: 8px;
              position: fixed;
              bottom: 0;
              left: 0;
              width: 100%;
              box-sizing: border-box;
              border-top: 1px solid #ddd; /* Linha sutil acima do rodapé */
              margin-top: 10px; /* Margem superior reduzida */
            }
  
            .footer p {
              margin: 3px 0; /* Redução da margem */
            }
  
            .footer .user-info {
              text-align: right;
              font-size: 8px;
              margin-top: 5px; /* Redução da margem superior */
            }
  
            /* Estilos específicos para impressão */
            @media print {
              body {
                font-size: 8px;
                color: #000;
                background-color: white;
              }
  
              .container {
                padding: 5px;
                width: 100%;
                max-width: 800px;
                margin: 0 auto;
              }
  
              .header {
                margin-bottom: 10px;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
  
              .company-info {
                font-size: 8px;
                color: #333;
                max-width: 50%;
              }
  
              .company-info a {
                text-decoration: none;
                color: #1a73e8;
              }
  
              .company-logo img {
                max-width: 100px;
                height: auto;
              }
  
              table {
                border: 1px solid #ddd;
                border-collapse: collapse;
                background-color: #fff;
                width: 100%;
                margin-top: 10px;
                box-sizing: border-box;
              }
  
              table th, table td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
                font-size: 8px;
              }
  
              table th {
                background-color: #f0f0f0;
                color: #333;
              }
  
              table td {
                background-color: #fff;
              }
  
              .footer {
                position: fixed;
                bottom: 0;
                left: 0;
                width: 100%;
                padding: 5px;
                background-color: #f0f0f0;
                color: #777;
                font-size: 8px;
                box-sizing: border-box;
              }
  
              .footer .user-info {
                text-align: right;
                font-size: 8px;
                margin-top: 5px;
                color: #bbb;
              }
  
              /* Ajustes para estilo consistente na impressão */
              .company-info p {
                margin: 3px 0;
              }
  
              .user-info p {
                margin: 3px 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Cabeçalho com dados da empresa e logotipo -->
            <div class="header">
              <div class="company-info">
                <p><strong>${printData?.descricao}</strong></p>
                <p><strong>Endereço:</strong> ${printData?.morada},${printData?.cidade},${printData?.bairro}</p>
                <p><strong>Telefone:</strong> ${printData?.numero}</p>
                <p><strong>Email:</strong> <a href="http://${printData?.email}" target="_blank">${printData?.email}</a></p>
              </div>
              <div class="company-logo">
                <img src="${logo}" alt="Logo da Empresa" />
              </div>
            </div>
  
            <!-- Tabela com os dados do formulário -->
            <table>
              <tr>
                <th>Código</th>
                <th>Familia</th>
               
              </tr>
              <tr>
                <td>${data.codigo}</td>
                <td>${data.familia}</td>
                
              </tr>
            </table>
  
            
          </div>
            <!-- Rodapé com nota e nome do usuário -->
            <div class="footer">
              <p><strong>Emitido por:</strong> ${printData?.descricao}</p>
              <div class="user-info">
                <p><strong>Imprimido por:</strong> ${user}</p>
              </div>
            </div>
          </div>
  
          <script>
            window.print();
          </script>
        </body>
      </html>
    `;

  // Abre uma nova janela ou aba para a impressão
  const printWindow = window.open('', '', 'width=800,height=600');
  if (printWindow) {
    // Escreve o conteúdo da impressão na nova janela
    printWindow.document.write(formContent);
    printWindow.document.close(); // Necessário para garantir que o conteúdo seja carregado
  }
};


export const printFamilyData = (families: any[], printData: Empresa | undefined, user: string | null, logo: string | null) => {
  const formContent = `
    <html>
      <head>
        <title>Relatório de Famílias</title>
        <style>
          @page {
            size: A4;
            margin: 1cm; /* Margem reduzida */
          }
          body {
            font-family: 'Arial', sans-serif; /* Fonte Arial para consistência */
            color: #333;
            background-color: #fff; /* Fundo branco */
            margin: 0;
            padding: 0;
            font-size: 8px;
            line-height: 1.3; /* Ajuste do espaçamento entre linhas */
          }
          .container {
            padding: 5mm; /* Preenchimento em milímetros */
            background-color: #fff;
            border: 1px solid #ddd;
            border-radius: 0; /* Removido bordas arredondadas */
            margin: 10px auto; /* Margem superior e inferior reduzida */
            max-width: 800px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px; /* Margem inferior reduzida */
            border-bottom: 1px solid #ddd; /* Linha sutil abaixo do cabeçalho */
            padding-bottom: 5px;
          }
          .company-info {
            font-size: 8px;
            color: #333;
          }
          .company-logo img {
            max-height: 60px; /* Altura máxima do logo reduzida */
          }
          .section-title {
            font-size: 10px; /* Tamanho da fonte dos títulos reduzido */
            font-weight: bold;
            color: #333; /* Cor do título escura */
            margin-top: 15px; /* Margem superior reduzida */
            margin-bottom: 5px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px; /* Margem inferior reduzida */
          }
          table th, table td {
            border: 1px solid #ddd;
            padding: 5px; /* Preenchimento reduzido */
            text-align: left;
            font-size: 8px;
          }
          table th {
            background-color: #f0f0f0; /* Cor de fundo clara para o cabeçalho */
            color: #333;
            text-transform: uppercase;
            font-weight: bold;
          }
          table tr:nth-child(even) {
            background-color: #fff; /* Fundo branco para linhas pares */
          }
          table td {
            color: #555;
          }
          .footer {
            text-align: center;
            font-size: 8px;
            color: #777;
            margin-top: 10px; /* Margem superior reduzida */
            padding-top: 5px;
            border-top: 1px solid #ddd; /* Linha sutil acima do rodapé */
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
  
          <div class="section">
            <div class="section-title">Relatório de Famílias</div>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Família</th>
                
                </tr>
              </thead>
              <tbody>
                ${families.map(family => `
                  <tr>
                    <td>${family.codigo}</td>
                    <td>${family.familia}</td>
                  
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
  
          
        </div>
        <div class="footer">
            <p><strong>Emitido por:</strong> ${printData?.descricao}</p>
            <p><strong>Usuário:</strong> ${user}</p>
          </div>
        <script>
          window.print();
        </script>
      </body>
    </html>
    `;

  const printWindow = window.open('', '', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.write(formContent);
    printWindow.document.close();
  }
};