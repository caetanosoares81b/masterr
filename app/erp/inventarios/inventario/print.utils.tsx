// printUtils.ts

import { InventoryItem } from "./inventory.types";

/**
 * Generates and prints an inventory report in a new window, organized in a table format with font size 9.
 * @param {Object.<string, InventoryItem[]>} printData - An object where keys are group names and values are arrays of InventoryItems.
 */
export const handlePrint = (printData: { [key: string]: InventoryItem[] }) => {
  let printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Por favor, permita que os pop-ups para este site para imprimir.');
    return;
  }

  printWindow.document.write(`
    <html>
    <head>
      <title>Inventário</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 9px; } /* Set base font size to 9px */
        h1 { text-align: center; margin-bottom: 20px; color: #007bff; }
        h2 {
          margin-top: 20px;
          padding: 5px 10px;
          background-color: #f0f0f0;
          border-left: 5px solid #007bff;
          font-size: 1.2em; /* Relative to the base font size */
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 15px;
          border: 1px solid #ddd;
          font-size: 9px; /* Table font size */
        }
        th, td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        th {
          background-color: #f0f0f0;
          font-weight: bold;
        }
        ul {
          list-style-type: none;
          padding: 0;
        }
        li {
          margin-bottom: 5px;
        }
      </style>
    </head>
    <body>
      <h1>Inventário</h1>
  `);

  for (const groupName in printData) {
    printWindow.document.write(`<h2>${groupName}</h2>`);
    printWindow.document.write(`
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Descrição</th>
            <th>Preço Venda</th>
            <th>Preço Compra</th>
            <th>Armazém</th>
            <th>Estoque Actual</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
    `);

    printData[groupName].forEach(item => {
      printWindow.document.write(`
          <tr>
            <td>${item.codigo || 'N/A'}</td>
            <td>${item.descricao || 'N/A'}</td>
            <td>${item.preco_venda || 'N/A'}</td>
            <td>${item.preco_compra || 'N/A'}</td>
            <td>${item.codigo_armazem || 'N/A'}</td>
            <td>${item.estoque_reposicao || 'N/A'}</td>
            <td>${item.status || 'N/A'}</td>
          </tr>
      `);
    });

    printWindow.document.write(`
        </tbody>
      </table>
    `);
  }

  printWindow.document.write(`
    </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
};