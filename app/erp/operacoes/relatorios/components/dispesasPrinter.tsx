interface Sale {
    id: number;
    codigo: string;
    descricao: string;
    categoria: string;
    valor: string;
    data: string;
    centroCusto: string;
    formaPagamento: string;
    observacoes: string;
    ativo: number;
    user_id: number;
    empresa_id: number;
    created_at: string;
    updated_at: string | null;
    receptor: string;
  }
  
  export const handlePrint = (sale: Sale, company: { nome: string; cnpj: string; endereco: string; telefone: string; email: string; site: string; }) => {
    const printContent = `
      <html>
      <head>
        <title>Impressão de Despesa</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f9;
            color: #333;
          }
          header, footer {
            background-color: #003580;
            color: white;
            text-align: center;
            padding: 10px 0;
          }
          header h1, footer p {
            margin: 0;
          }
          .content {
            padding: 20px;
            max-width: 800px;
            margin: auto;
            background: white;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
          }
          h2 {
            text-align: center;
            margin-bottom: 20px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }
          th {
            background-color: #003580;
            color: white;
          }
          @media print {
            header, footer {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div>
          <h1>Relatório de Despesa - ${company.nome}</h1>
          <p>CNPJ: ${company.cnpj} | Telefone: ${company.telefone}</p>
          <p>Endereço: ${company.endereco} | Email: ${company.email} | Website: ${company.site}</p>
        </div>
        <div class="content">
          <h2>Detalhes da Despesa</h2>
          <table>
            <tr><th>Código</th><td>${sale.codigo}</td></tr>
            <tr><th>Descrição</th><td>${sale.descricao}</td></tr>
            <tr><th>Categoria</th><td>${sale.categoria}</td></tr>
            <tr><th>Valor</th><td>${sale.valor}</td></tr>
            <tr><th>Forma de Pagamento</th><td>${sale.formaPagamento}</td></tr>
            <tr><th>Receptor</th><td>${sale.receptor}</td></tr>
            <tr><th>Data</th><td>${sale.data}</td></tr>
          </table>
        </div>
        <footer>
          <p>© 2025 ${company.nome}. Todos os direitos reservados.</p>
        </footer>
      </body>
      </html>
    `;
    
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };
  

  export const handlePrintAll = (sale: Sale, company: { nome: string; cnpj: string; endereco: string; telefone: string; email: string; site: string}) => {
    // Handle the printing logic for a single sale object here
  };
  