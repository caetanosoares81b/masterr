import { Empresa } from "@/components/types/companyType";

interface ItemType {
    itemId: number;
    descricao: string;
    itemWarehouseId: number;
    batch: string;
    quantity: string;
    unitPrice: string;
    itemCompraId: number;
    code: string;
    iva: number | null;
    discount: number | null;
}


interface DataToPrint {
    compra_id: number;
    user_id: number | null;
    documentType: string;
    document_number: string;
    seriesId: number;
    emissionDate: string;
    supplierCode: string;
    supplierName: string;
    address: string | null;
    nuit: string;
    currency: string;
    externalDocNumber: string | null;
    total: string;
    created_at: string;
    updated_at: string | null;
    empresa_id: number;
    loadLocation: string | null;
    unloadLocation: string | null;
    supplierNuit: string;
    supplierEmail: string;
    supplierPhone1: string;
    supplierPhone2: string;
    supplierCountry: string;
    supplierProvince: string;
    supplierDistrict: string;
    supplierNeighborhood: string;
    supplierNumber: string;
    supplierComplement: string;
    supplierBankName: string;
    supplierAccountNumber: string;
    supplierNib: string;
    supplierNiub: string;
    supplierPaymentType: string;
    supplierPaymentMethod: string;
    loadWarehouseCode: string | null;
    loadLocationDesc: string | null;
    loadWarehouseProvince: string | null;
    loadWarehouseDistrict: string | null;
    loadWarehouseBairro: string | null;
    loadWarehouseNumber: string | null;
    unloadWarehouseCode: string | null;
    unloadWarehouseDescription: string | null;
    unloadLocationDesc: string | null;
    unloadWarehouseDistrict: string | null;
    unloadWarehouseBairro: string | null;
    unloadWarehouseNumber: string | null;
    seriesDescricao: string;
    seriesANO: number;
    items: ItemType[];
    ivaTotal?: number;
    payment_condition?: string;
    series_id?:number

}

export const printFormData = (
    itemToPrint: any,
    dataToPrint: any,
    user: string | null,
    printData: Empresa | undefined
) => {
    const items = Array.isArray(itemToPrint) ? itemToPrint : [itemToPrint];

    // Cálculos
    const subtotal = items.reduce((acc: number, item: ItemType) => {
        const quantity = parseFloat(item.quantity);
        const unitPrice = parseFloat(item.unitPrice);
        const discount = item.discount ? parseFloat(item.discount.toString()) : 0;

        return acc + quantity * unitPrice - discount;
    }, 0);


    const ivaTotal = parseFloat(dataToPrint.ivaTotal?.toString() || '0');
    const total = parseFloat((subtotal + ivaTotal).toFixed(2));

    // Rest of the code, using items, subtotal, ivaTotal and total

 // Conteúdo do formulário
 const formContent = `
 <html lang="pt">
 <head>
   <meta charset="utf-8"/>
   <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
   <title>Factura</title>
   <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
   <style>
     body {
       margin: 0;
       padding: 0;
       font-family: 'Arial', sans-serif;
       background-color: #f9f9f9; /* Cor de fundo mais suave */
     }
     .a4 {
       width: 210mm;
       min-height: 297mm;
       margin: 20px auto;
       padding: 20mm;
       box-sizing: border-box;
       background-color: white;
       box-shadow: 0 0 10px rgba(0,0,0,0.1);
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
       font-size: 16pt;
     }
     .text-sm {
       font-size: 10pt;
     }
      .border-top {
       border-top: 1px solid #000;
     }
     .border-left-transparent {
        border-left: 1px solid transparent;
     }
     .bg-white {
        background-color: #fff;
      }
     .mt-4 {
        margin-top: 16px;
     }
     .mt-8 {
        margin-top: 32px;
      }
     .mb-4 {
        margin-bottom: 16px;
      }
     .mb-8 {
       margin-bottom: 32px;
      }
     .header-row {
       background-color: #2D3748;
       color: white;
       font-weight: bold;
      }
     .header-cell {
      text-align: center;
      padding: 8px;
      border: 1px solid #ddd;
      }

     @media print {
       @page {
         size: A4;
         margin: 0;
       }
       body {
         margin: 0;
         padding: 0;
         font-family: 'Arial', sans-serif;
         background-color: #f9f9f9;
       }
        .a4 {
         width: 100%;
         max-width: 210mm;
         margin: 0 auto;
         padding: 20mm;
         box-sizing: border-box;
         background-color: white;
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
         font-size: 16pt;
       }
       .text-sm {
         font-size: 10pt;
       }
        .border-top {
          border-top: 1px solid #000;
        }
       .border-left-transparent {
          border-left: 1px solid transparent;
       }
       .bg-white {
           background-color: #fff;
       }
        .mt-4 {
          margin-top: 16px;
       }
       .mt-8 {
         margin-top: 32px;
       }
       .mb-4 {
          margin-bottom: 16px;
       }
        .mb-8 {
           margin-bottom: 32px;
         }
       .header-row {
          background-color: #2D3748;
           color: white;
           font-weight: bold;
       }
       .header-cell {
          text-align: center;
          padding: 8px;
          border: 1px solid #ddd;
        }
     }
   </style>
 </head>
 <body>
   <div class="a4">
   
     <!-- Cabeçalho da Fatura -->
     <section class="header mb-8 flex">
       <div class="flex justify-between items-end w-full">
         <div>
           <img src="${printData?.logotipoUrl || 'Logo Não Definido'}" alt="Logo da Empresa" class="mb-2" width="120" height="40" />
           <p class="text-sm">${printData?.descricao || "Nome da Empresa Não Definido"}</p>
           <p class="text-sm">${printData?.provincia || "Endereço Não Definido"}</p>
           <p class="text-sm">${printData?.numero || "Contatos Não Definidos"}</p>
           <p class="text-sm">${printData?.email || "Email Não Definido"}</p>
           <p class="text-sm">${printData?.nuit || "Nuit Não Definido"}</p>
         </div>
         <div class="text-right">
           <p class="text-sm">Exmo.(s) Sr.(s)</p>
           <p class="text-sm">${dataToPrint?.supplierName || "Cliente Não Definido"}</p>
           <p class="text-sm">${dataToPrint?.supplierProvince || "Província Não Definida"}</p>
           <p class="text-sm">${dataToPrint?.supplierDistrict || "Distrito Não Definido"}</p>
           <p class="text-sm">${dataToPrint?.supplierNeighborhood || "Bairro Não Definido"}</p>
         </div>
       </div>
     </section>

     <!-- Título da Fatura -->
     <section class="invoice-title mb-4">
       <h1 class="text-xl font-bold">${dataToPrint?.documentType} N.º ${dataToPrint?.document_number || "Número Não Definido"}</h1>
     </section>

     <!-- Dados da Fatura -->
     <section class="invoice-details mb-4">
       <table class="w-full text-sm border-top border-left-transparent">
         <thead>
           <tr class="header-row">
             <th class="header-cell">Documento</th>
             <th class="header-cell">Série</th>
             <th class="header-cell">Moeda</th>
             <th class="header-cell">Data</th>
           </tr>
         </thead>
         <tbody>
           <tr>
             <td class="border-top border-left-transparent px-4 py-2">${dataToPrint?.documentType}</td>
             <td class="border-top border-left-transparent px-4 py-2">${dataToPrint?.seriesANO}</td>
             <td class="border-top border-left-transparent px-4 py-2">MT</td>
             <td class="border-top border-left-transparent px-4 py-2">${new Date(dataToPrint?.emissionDate).toLocaleDateString()}</td>
           </tr>
           <tr>
             <td class="border-top border-left-transparent px-4 py-2">Condição de Pagamento</td>
             <td class="border-top border-left-transparent px-4 py-2">Vencimento</td>
             <td class="border-top border-left-transparent px-4 py-2">Total</td>
             <td class="border-top border-left-transparent px-4 py-2">IVA</td>
           </tr>
           <tr>
             <td class="border-top border-left-transparent px-4 py-2">${dataToPrint?.supplierPaymentType}</td>
             <td class="border-top border-left-transparent px-4 py-2">${new Date(dataToPrint?.emissionDate).toLocaleDateString()}</td>
             <td class="border-top border-left-transparent px-4 py-2">${total}</td>
             <td class="border-top border-left-transparent px-4 py-2">${ivaTotal}</td>
           </tr>
         </tbody>
       </table>
     </section>

     <!-- Itens da Fatura -->
     <section class="invoice-items mb-4">
       <table class="w-full text-sm border-top border-left-transparent">
         <thead>
           <tr class="header-row">
             <th class="header-cell">Código</th>
             <th class="header-cell">Descrição</th>
             <th class="header-cell">Qtd.</th>
             <th class="header-cell">P. Unitário</th>
             <th class="header-cell">Valor</th>
           </tr>
         </thead>
         <tbody>
           ${items
             .map(
               (item: ItemType) => ` 
               <tr>
                 <td class="border-top border-left-transparent px-4 py-2">${item.code}</td>
                 <td class="border-top border-left-transparent px-4 py-2">${item.descricao}</td>
                 <td class="border-top border-left-transparent px-4 py-2">${item.quantity}</td>
                 <td class="border-top border-left-transparent px-4 py-2">${item.unitPrice}</td>
                 <td class="border-top border-left-transparent px-4 py-2">${(parseFloat(item.quantity) * parseFloat(item.unitPrice)).toFixed(2)}</td>
               </tr>`
             )
             .join("")}

           <!-- Detalhes do Imposto -->
           <tr class="font-bold">
             <td colspan="4" class="border-top border-left-transparent px-4 py-2 mt-6 pt-6">Detalhes do Imposto</td>
           </tr>
           <tr>
             <td colspan="4" class="text-right border-top border-left-transparent px-4 py-2">IVA</td>
             <td class="border-top border-left-transparent px-4 py-2">${ivaTotal}</td>
           </tr>
           <tr>
             <td colspan="4" class="text-right border-top border-left-transparent px-4 py-2">Total</td>
             <td class="border-top border-left-transparent px-4 py-2">${total}</td>
           </tr>
         </tbody>
       </table>
     </section>

     <!-- Rodapé -->
     <section class="footer mt-8">
       <div class="flex justify-between items-center mb-8">
         <div>
           <p class="text-sm">Total (MT)</p>
           <p class="text-xl font-bold">${total}</p>
         </div>
       </div>
       <div class="mb-8">
        <div>
         <p class="text-sm">Dados Bancários:</p>
         <p class="text-sm">${printData?.banco}</p>
         <p class="text-sm">Conta nº: ${printData?.numeroConta}</p>
         <p class="text-sm">NIB: ${printData?.nib} 102106111</p>
        </div>
     
       </div>
       <div class="text-center flex justify-between text-sm">
         <p class="text-sm">Documento Processado por Computador / © CS ERP SaaS ${new Date().getFullYear()}</p>
        <div class="text-sm">
        user: ${user}
        </div>
         </div>
     </section>
      <div class="print-button-container">
      <button class="print-button" onclick="window.print()">Imprimir</button>
      </div>
   </div>
   <style>
        .print-button-container {
          text-align: center;
          margin-top: 20px;
        }
        .print-button {
          padding: 10px 20px;
           background-color: #4caf50;
           color: white;
           border: none;
          cursor: pointer;
        }

        @media print {
         .print-button-container {
            display: none;
            }
          }
      </style>
 </body>
 </html>
`;


    const printWindow = window.open("", "_blank", "width=800,height=600");
    printWindow?.document.write(formContent);
    printWindow?.document.close();
};