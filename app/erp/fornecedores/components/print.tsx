import { Empresa } from "@/components/types/companyType";
import { useEffect, useState } from "react";

export const printFormData = (data: any, printData: Empresa | undefined, user: string | null) => {
  
       console.log(data, printData)
     
    
     // Gera o conteúdo HTML com os dados do formulário, dados do usuário logado e dados da empresa
      const formContent = `
      <html>
        <head>
          <title>Impressão dos Dados do Formulário</title>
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
                <p><strong>Website:</strong> <a href="http://${printData?.email}" target="_blank">${printData?.email}</a></p>
              </div>
              <div class="company-logo">
                <img src="${printData?.logotipoUrl}" alt="Logo da Empresa" />
              </div>
            </div>
  
            <!-- Tabela com os dados do formulário -->
            <table>
              <thead>
                  <tr>
                    <th>Código</th>
                    <th>Descrição</th>
                    <th>Província</th>
                    <th>Distrito/Cidade</th>
                    <th>Bairro</th>
                    <th>Número</th>
                  </tr>
              </thead>
              <tbody>
                 <tr>
                    <td>${data.codigo}</td>
                    <td>${data.descricao}</td>
                    <td>${data.provincia}</td>
                    <td>${data.distritoCidade}</td>
                    <td>${data.bairro}</td>
                    <td>${data.numero}</td>
                 </tr>
              </tbody>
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
  
    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(formContent);
      printWindow.document.close();
    }
  };
  




  export const printFornecedorData = (fornecedores: any[], printData: Empresa | undefined, user: string | null) => {
    const formContent = `
    <html>
      <head>
        <title>Relatório de Fornecedores</title>
        <style>
          @page {
            size: A4 landscape; /* Definir a orientação como vertical */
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
            max-width:100%;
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
              <p><strong>${printData?.descricao}</strong></p>
              <p>${printData?.morada}, ${printData?.cidade}, ${printData?.bairro}</p>
              <p><strong>Telefone:</strong> ${printData?.numero}</p>
              <p><strong>Website:</strong> <a href="http://${printData?.email}" target="_blank">${printData?.email}</a></p>
            </div>
            <div class="company-logo">
              <img src="${printData?.logotipoUrl}" alt="Logo da Empresa" />
            </div>
          </div>
  
         
            <div class="section-title">Relatório de Fornecedores</div>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nome</th>
                  <th>NUIT</th>
                  <th>País</th>
                  <th>Telefone</th>
                  <th>Email</th>
                  <th>Tipo de Pagamento</th>
                  <th>Forma de Pagamento</th>
                </tr>
              </thead>
              <tbody>
                ${fornecedores.map(fornecedor => `
                  <tr>
                    <td>${fornecedor.codigo}</td>
                    <td>${fornecedor.nome}</td>
                    <td>${fornecedor.nuit}</td>
                    <td>${fornecedor.pais}</td>
                    <td>${fornecedor.telefone1}</td>
                    <td>${fornecedor.email}</td>
                    <td>${fornecedor.tipo_pagamento}</td>
                    <td>${fornecedor.forma_pagamento}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
       
           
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