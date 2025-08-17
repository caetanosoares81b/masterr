import { Empresa } from "@/components/types/companyType";

interface ClientData {
    id: string,
    key: number;
    codigo: string;
    nome: string;
    provincia: string;
    distrito?: string;
    bairro?: string;
    numero?: string;
    nuit?: string;
    telefone1: string;
    telefone2?: string;
    email: string;
    tipo_pagamento: string;
    forma_pagamento: string;
    user_id: number;
    created_at?: string;
    updated_at?: string | null;
}


export const printClientData = (data: any[], company: Empresa | undefined, user: string | null) => {
    console.log(data, company)

    // Gera o conteúdo HTML com os dados do formulário, dados do usuário logado e dados da empresa
    const formContent = `
      <html>
        <head>
          <title>Impressão dos Dados do Projeto</title>
          <style>
            @page {
              size: A4;
              margin: 1cm;
            }

            body {
              font-family: 'Arial', sans-serif;
              margin: 0;
              padding: 0;
              background-color: #fff;
              color: #333;
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
              line-height: 1.4;
              font-size: 8px;
            }

            .container {
              width: 100%;
              padding: 5mm;
              box-sizing: border-box;
            }

            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 10px;
              width: 100%;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
            }

            .company-info {
              font-size: 8px;
              color: #333;
              max-width: 50%;
              line-height: 1.3;
            }

            .company-info p {
              margin: 3px 0;
            }

            .company-info a {
              color: #1a73e8;
              text-decoration: none;
            }

            .company-logo img {
              max-width: 100px;
              height: auto;
              margin-left: auto;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              border: 1px solid #ddd;
              border-radius: 0;
              table-layout: fixed;
              background-color: #fff;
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
              font-weight: bold;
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
              padding: 5px;
              background-color: #f0f0f0;
              color: #777;
              font-size: 8px;
              position: fixed;
              bottom: 0;
              left: 0;
              width: 100%;
              box-sizing: border-box;
              border-top: 1px solid #ddd;
              margin-top: 10px;
            }

            .footer p {
              margin: 3px 0;
            }

            .footer .user-info {
              text-align: right;
              font-size: 8px;
              margin-top: 5px;
            }
          }
        </style>
        </head>
        <body>
          <div class="container">
            <!-- Cabeçalho com dados da empresa e logotipo -->
            <div class="header">
              <div class="company-info">
                <p><strong>${company?.descricao || "N/A"}</strong></p>
                <p><strong>Endereço:</strong> ${company?.morada || "N/A"}, ${company?.cidade || "N/A"}, ${company?.bairro || "N/A"}</p>
                <p><strong>Telefone:</strong> ${company?.numero || "N/A"}</p>
                <p><strong>Website:</strong> <a href="http://${company?.email || "#"}" target="_blank">${company?.email || "N/A"}</a></p>
              </div>
              <div class="company-logo">
                <img src="${company?.logotipoUrl || ""}" alt="Logo da Empresa" style="max-width: 100px; max-height: 60px;" />
              </div>
            </div>
  
            <!-- Tabela com os dados do formulário -->
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nome do Projeto</th>
                  <th>Data de Início</th>
                  <th>Previsão de Conclusão</th>
                  <th>Colaborador</th>
                  <th>Localização</th>
                  <th>Observações</th>
                </tr>
              </thead>
              <tbody>
              ${data.map(item => `
                 <tr>
                    <td>${item?.codigo || "N/A"}</td>
                    <td>${item?.nome_projeto || "N/A"}</td>
                    <td>${item?.data_inicio || "N/A"}</td>
                    <td>${item?.data_previsao_conclusao || "N/A"}</td>
                    <td>${item?.nome_colaborador || "N/A"}</td>
                    <td>${item?.localizacao || "N/A"}</td>
                    <td>${item?.observacoes_projeto || "N/A"}</td>
                  </tr>
              `)}
              </tbody>
            </table>
  
            <!-- Rodapé com nota e nome do usuário -->
            <div class="footer">
              <p>Emitido por: ${company?.descricao || "N/A"}</p>
              <div class="user-info">
                <p>Imprimido por: ${user || "N/A"}</p>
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
  
   interface Colaborador {
    id: string;
    key: number;
    codigo: string;
    nome: string;
    provincia: string;
    distrito?: string;
    bairro?: string;
    numero?: string;
    nuit?: string;
    telefone1: string;
    telefone2?: string;
    email: string;
    cargo: string;
    regimeTrabalho: string;

    tipo_pagamento: string;
    forma_pagamento: string;
    user_id: number;
    created_at?: string;
    updated_at?: string | null;
}


export const printFormData = (data: any, company: Empresa | undefined, user: string | null) => {

    console.log(data, company)


    // Gera o conteúdo HTML com os dados do formulário, dados do usuário logado e dados da empresa
    const formContent = `
      <html>
        <head>
          <title>Impressão dos Dados do Projeto</title>
          <style>
            @page {
              size: A4;
              margin: 1cm;
            }

            body {
              font-family: 'Arial', sans-serif;
              margin: 0;
              padding: 0;
              background-color: #fff;
              color: #333;
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
              line-height: 1.4;
              font-size: 8px;
            }

            .container {
              width: 100%;
              padding: 5mm;
              box-sizing: border-box;
            }

            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 10px;
              width: 100%;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
            }

            .company-info {
              font-size: 8px;
              color: #333;
              max-width: 50%;
              line-height: 1.3;
            }

            .company-info p {
              margin: 3px 0;
            }

            .company-info a {
              color: #1a73e8;
              text-decoration: none;
            }

            .company-logo img {
              max-width: 100px;
              height: auto;
              margin-left: auto;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              border: 1px solid #ddd;
              border-radius: 0;
              table-layout: fixed;
              background-color: #fff;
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
              font-weight: bold;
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
              padding: 5px;
              background-color: #f0f0f0;
              color: #777;
              font-size: 8px;
              position: fixed;
              bottom: 0;
              left: 0;
              width: 100%;
              box-sizing: border-box;
              border-top: 1px solid #ddd;
              margin-top: 10px;
            }

            .footer p {
              margin: 3px 0;
            }

            .footer .user-info {
              text-align: right;
              font-size: 8px;
              margin-top: 5px;
            }
          }
        </style>
        </head>
        <body>
          <div class="container">
            <!-- Cabeçalho com dados da empresa e logotipo -->
            <div class="header">
              <div class="company-info">
                <p><strong>${company?.descricao || "N/A"}</strong></p>
                <p><strong>Endereço:</strong> ${company?.morada || "N/A"}, ${company?.cidade || "N/A"}, ${company?.bairro || "N/A"}</p>
                <p><strong>Telefone:</strong> ${company?.numero || "N/A"}</p>
                <p><strong>Website:</strong> <a href="http://${company?.email || "#"}" target="_blank">${company?.email || "N/A"}</a></p>
              </div>
              <div class="company-logo">
                <img src="${company?.logotipoUrl || ""}" alt="Logo da Empresa" style="max-width: 100px; max-height: 60px;" />
              </div>
            </div>
  
            <!-- Tabela com os dados do formulário -->
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nome do Projeto</th>
                  <th>Data de Início</th>
                  <th>Previsão de Conclusão</th>
                  <th>Colaborador</th>
                  <th>Localização</th>
                  <th>Observações</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${data.codigo || "N/A"}</td>
                  <td>${data.nome_projeto || "N/A"}</td>
                  <td>${data.data_inicio || "N/A"}</td>
                  <td>${data.data_previsao_conclusao || "N/A"}</td>
                  <td>${data.nome_colaborador || "N/A"}</td>
                  <td>${data.localizacao || "N/A"}</td>
                  <td>${data.observacoes_projeto || "N/A"}</td>
                </tr>
              </tbody>
            </table>
  
            <!-- Rodapé com nota e nome do usuário -->
            <div class="footer">
              <p>Emitido por: ${company?.descricao || "N/A"}</p>
              <div class="user-info">
                <p>Imprimido por: ${user || "N/A"}</p>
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
  
export const propriedades = printFormData;