// exportUtils.ts

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

interface ExportItem {
    [key: string]: any;
}

/**
 * Exports an array of objects to an Excel file.
 * @param {ExportItem[]} data - The array of objects to export.
 * @param {string} [fileName="data.xlsx"] - The name of the Excel file to create.
 */
export const exportToExcel = (data: ExportItem[], fileName: string = "data.xlsx") => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, fileName);
};

/**
 * Exports an array of objects to a PDF file.
 * @param {ExportItem[]} data - The array of objects to export.
 * @param {string} [fileName="data.pdf"] - The name of the PDF file to create.
 * @param {string} [title="Data"] - The title to display at the top of the PDF.
 * @param {any} [company] - Optional company information for the header.
 * @param {(date: any) => string} [formatDate] - Optional function to format dates.
 * @param {(value: any) => string} [formatCurrency] - Optional function to format currency values.
 */
export const exportToPDF = (data: ExportItem[], fileName: string = "data.pdf", title: string = "Data", company?: any, formatDate?: (date: any) => string, formatCurrency?: (value: any) => string) => {
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    const titleFontSize = 10;
    const headerFontSize = 8;
    const textFontSize = 8;
    const rowHeight = 8;
    const currentDate = new Date().toLocaleDateString("pt-PT");

    // Cabeçalho: Nome da empresa e informações de contato
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`${company?.descricao}`, margin, margin + 10);
    doc.text(`${company?.provincia}`, margin, margin + 15);
    doc.text(`Telefone: ${company?.numero}`, margin, margin + 20);
    doc.text(`Email: ${company?.email}`, margin, margin + 25);

    // Título do Relatório em azul
    doc.setFontSize(titleFontSize);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 255);
    doc.text(title, margin, margin + 40);
    doc.setTextColor(0, 0, 0);

    // Linha de separação
    doc.setLineWidth(0.3);
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, margin + 45, pageWidth - margin, margin + 45);

    // Cabeçalhos de Tabela
    let yPosition = margin + 50;
    doc.setFillColor(173, 216, 230);
    doc.rect(margin, yPosition, 180, rowHeight, 'F');

    doc.setFontSize(headerFontSize);
    doc.setFont("helvetica", "bold");

    // Determine headers dynamically from the data
    const headers = Object.keys(data[0] || {}); // Ensure data[0] exists before calling Object.keys

    // Calculate column widths based on number of headers
    const numHeaders = headers.length;
    const columnWidth = 180 / numHeaders; // Divide available width equally

    // Position the headers dynamically
    let xPosition = margin;
    headers.forEach((header) => {
        doc.text(header, xPosition, yPosition + 7);
        xPosition += columnWidth; // Increment xPosition by columnWidth
    });


    // Linha abaixo do cabeçalho
    yPosition += rowHeight;
    doc.line(margin, yPosition, pageWidth - margin, yPosition);

    // Corpo da Tabela
    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "normal");

    // --- Initialize Summary Variables ---
    let totalQuantityInStock = 0;
    let totalValueOfStock = 0;
    let activeItemsCount = 0;
    let inactiveItemsCount = 0;


    data.forEach((item) => {
        const isEvenRow = data.indexOf(item) % 2 === 0;
        doc.setFillColor(isEvenRow ? 240 : 255, 248, 255);
        doc.rect(margin, yPosition, 180, rowHeight, 'F');

        doc.setTextColor(0, 0, 0);

        // Position the data dynamically
        let xPosition = margin;
        headers.forEach((header) => {
            const value = item[header];
            let formattedValue = value;

            if (header.toLowerCase().includes('date') && formatDate) {
                formattedValue = formatDate(value); // Format dates
            } else if (header.toLowerCase().includes('valor') && formatCurrency) {
                formattedValue = formatCurrency(value); // Format currency
            }

            doc.text(String(formattedValue), xPosition, yPosition + 7);
            xPosition += columnWidth; // Increment xPosition by columnWidth
        });


        // --- UPDATE SUMMARY HERE ---
        totalQuantityInStock += Number(item.quantityInStock) || 0;
        totalValueOfStock += (Number(item.quantityInStock) || 0) * (Number(item.costPerItem) || 0);

        if (item.itemStatus === 'active') {
            activeItemsCount++;
        } else if (item.itemStatus === 'inactive') {
            inactiveItemsCount++;
        }


        yPosition += rowHeight;
        doc.line(margin, yPosition, pageWidth - margin, yPosition);

        if (yPosition > 280) {
            doc.addPage();
            yPosition = 20;  // Reset yPosition for the new page

            // Repeat Company Info and Title
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text(`${company?.descricao}`, margin, margin + 10);
            doc.text(`${company?.provincia}`, margin, margin + 15);
            doc.text(`Telefone: ${company?.numero}`, margin, margin + 20);
            doc.text(`Email: ${company?.email}`, margin, margin + 25);

            doc.setFontSize(titleFontSize);
            doc.setFont("helvetica", "bold");
            doc.setTextColor(0, 0, 255);
            doc.text(title, margin, margin + 40);
            doc.setTextColor(0, 0, 0);

            doc.setLineWidth(0.3);
            doc.setDrawColor(200, 200, 200);
            doc.line(margin, margin + 45, pageWidth - margin, margin + 45);

            // Repeat Table Headers
            doc.setFillColor(173, 216, 230);
            doc.rect(margin, yPosition, 180, rowHeight, 'F');

            doc.setFontSize(headerFontSize);
            doc.setFont("helvetica", "bold");

            xPosition = margin; // Reset xPosition
            headers.forEach((header) => {
                doc.text(header, xPosition, yPosition + 7);
                xPosition += columnWidth;
            });

            yPosition += rowHeight;
            doc.line(margin, yPosition, pageWidth - margin, yPosition);
        }
    });

    // Draw Summary Box
    const summaryBoxY = yPosition + 20;
    doc.setLineWidth(0.3);
    doc.setDrawColor(0, 0, 0);
    doc.rect(margin, summaryBoxY, pageWidth - 2 * margin, 40, 'D'); // 'D' for outline

    doc.setFontSize(textFontSize);
    doc.setFont("helvetica", "bold");
    
    // Rodapé
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Processado por computador", margin, pageHeight - 15);
    doc.text(`Impresso em ${currentDate}`, pageWidth - margin - 50, pageHeight - 15);

    doc.save(fileName);
};