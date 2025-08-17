import jsPDF from "jspdf";
import { Sale } from "../../recebimentos/types";

export const handlePrint = (sale: any) => {
  const doc = new jsPDF();

  // Definições iniciais
  const margin = 10;
  let currentY = margin;

  // Cabeçalho
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Detalhes da Venda", margin, currentY);
  doc.setLineWidth(0.5);
  doc.line(margin, currentY + 2, 200 - margin, currentY + 2); // Linha divisória
  currentY += 10;

  // Informações gerais
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  const details = [
    `Cliente: ${sale.nome}`,
    `Data de Emissão: ${sale.emission_date}`,
    `Total: ${sale.total}`,
    `Forma de Pagamento: ${sale.payment_condition}`,
    `Tipo de Documento: ${sale.document_type}`,
  ];

  details.forEach((text) => {
    doc.text(text, margin, currentY);
    currentY += 8;
  });

  // Verificar e listar itens
  if (sale.items.length > 0) {
    currentY += 5; // Espaçamento adicional
    doc.setFont("helvetica", "bold");
    doc.text("Itens:", margin, currentY);
    currentY += 8;

    doc.setFont("helvetica", "normal");
    sale.items.forEach((item: { descricao: any; quantity: any }, index: number) => {
      if (currentY > 280) {
        // Adicionar uma nova página se o espaço for insuficiente
        doc.addPage();
        currentY = margin;
      }
      doc.text(
        `${index + 1}. ${item.descricao} - Quantidade: ${item.quantity}`,
        margin,
        currentY
      );
      currentY += 8;
    });
  }

  // Rodapé
  currentY = 280; // Ajuste o rodapé para o fim da página
  doc.setFontSize(10);
  doc.setFont("helvetica", "italic");
  doc.text("Documento gerado automaticamente", margin, currentY);

  // Salvar o arquivo PDF
  doc.save(`Venda-${sale.id}.pdf`);
};
