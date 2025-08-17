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

export const printFormData = (data: any, company: Empresa | undefined, user: string | null) => {

    console.log(data, company)


    // Gera o conteúdo HTML com os dados do formulário, dados do usuário logado e dados da empresa
    const formContent = `
      <html>
        <head>
          <title>Impressão dos Dados do Colaborador</title>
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
                  <th>Nome</th>
                  <th>Gênero</th>
                  <th>Telefone 1</th>
                  <th>Telefone 2</th>
                  <th>Email</th>
                  <th>Cargo</th>
                  <th>Regime de Trabalho</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${data.nome || "N/A"}</td>
                  <td>${data.genero || "N/A"}</td>
                  <td>${data.telefone1 || "N/A"}</td>
                  <td>${data.telefone2 || "N/A"}</td>
                  <td>${data.email || "N/A"}</td>
                  <td>${data.cargo || "N/A"}</td>
                  <td>${data.regimeTrabalho || "N/A"}</td>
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
  export const printClientData = (Colaboradores: any[], company: Empresa | undefined, user: string | null) => {
      console.log(Colaboradores)
      const formContent = `
      <html>
        <head>
          <title>Relatório de Colaboradores</title>
          <style>
            @page {
              size: A4 landscape;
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
              max-width: 100%;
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
          }
        </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="company-info">
                <p><strong>${company?.descricao || "N/A"}</strong></p>
                <p>${company?.morada || "N/A"}, ${company?.cidade || "N/A"}, ${company?.bairro || "N/A"}</p>
                <p><strong>Telefone:</strong> ${company?.numero || "N/A"}</p>
                <p><strong>Website:</strong> <a href="http://${company?.email || "#"}" target="_blank">${company?.email || "N/A"}</a></p>
              </div>
              <div class="company-logo">
                <img src="${company?.logotipoUrl || ""}" alt="Logo da Empresa" style="max-width: 100px; max-height: 60px;"/>
              </div>
            </div>
    
           
              <div class="section-title">Relatório de Colaboradores</div>
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nome</th>
                    <th>Província</th>
                    <th>Bairro</th>
                    <th>Telefone 1</th>
                    <th>Telefone 2</th>
                    <th>Email</th>
                    <th>cargo</th>
                    <th>Regime</th>
             
                  </tr>
                </thead>
                <tbody>
                  ${Colaboradores.map(Colaboradore => `
                    <tr>
                      <td>${Colaboradore?.codigo || "N/A"}</td>
                      <td>${Colaboradore?.nome || "N/A"}</td>
                      <td>${Colaboradore?.provincia || "N/A"}</td>
                      <td>${Colaboradore?.bairro || "N/A"}</td>
                      <td>${Colaboradore?.telefone1 || "N/A"}</td>
                      <td>${Colaboradore?.telefone2 || "N/A"}</td>
                      <td>${Colaboradore?.email || "N/A"}</td>
                      <td>${Colaboradore?.cargo || "N/A"}</td>
                      <td>${Colaboradore?.regimeTrabalho || "N/A"}</td>
                    
                    </tr>
                  `).join('')}
                </tbody>
              </table>
             
    
            <div class="footer">
              <p>Emitido por: ${company?.descricao || "N/A"}</p>
              <p><strong>Usuário:</strong> ${user || "N/A"}</p>
            </div>
          </div>
          <script>
            window.print();
          </script>
        </body>
      </html>
      `;
    
      const printWindow = window.open('', '', 'width=1200,height=600');
      if (printWindow) {
        printWindow.document.write(formContent);
        printWindow.document.close();
      }
    };