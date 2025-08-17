"use client"; // Adicione esta linha no topo do arquivo
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import React, { useEffect, useState } from 'react';
import axios from "axios";
import { PrinterFilled } from '@ant-design/icons';

interface Service {
  descricao: string;
  preco: string;
  quantidade: string;
  desconto: string;
  total: string;
}

interface ClientInfo {
  nome: string;
  nif: string;
  phone: string;
  address: string;
  email: string;
}

interface Company {
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  nuit: string;
  logo: string; // Assume que é uma URL ou base64 string
}

interface Item {
  descricao: string;
  key: number;
  quantity: number;
  price: number;
  discount: number;
  total: number;
}

interface InvoiceProps {
  invoiceData: string;
  clientInfo: ClientInfo;
  items: Item[];
  company: Company;
}
const Invoice: React.FC<InvoiceProps> = ({ clientInfo, items, invoiceData, company }) => {
  const [logotipo, setLogotipo] = useState<string>("");

  useEffect(() => {
    axios.get<string>(`https://lobster-app-e8hhf.ondigitalocean.app/api/uploads/${company.logo}`)
      .then((response) => {
        setLogotipo(response.data);
      })
      .catch((error) => {
        console.log(error);
      });
  }, [company.logo]);

  const generatePDF = () => {
    const input = document.getElementById('invoice');
    if (input) {
      html2canvas(input, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210;
        const pageHeight = 295;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        const footer = document.getElementById('footer');
        if (footer) {
          html2canvas(footer, { scale: 2 }).then((footerCanvas) => {
            const footerImgData = footerCanvas.toDataURL('image/png');
            pdf.addPage();
            pdf.addImage(footerImgData, 'PNG', 0, 0, imgWidth, footerCanvas.height * imgWidth / footerCanvas.width);
            const pdfOutput = pdf.output('blob');
            const url = URL.createObjectURL(pdfOutput);
            window.open(url, '_blank');
          });
        }
      });
    } else {
      console.error("Elemento com ID 'invoice' não encontrado.");
    }
  };

  if (!clientInfo) {
    return <div>Cliente não encontrado.</div>;
  }

  return (
    <>
      <div className='w-[794px] bg-white p-24 h-[1123px] relative flex flex-col items-center' id="invoice">
        <div className='text-center font-bold mb-16'>
          <img src={logotipo} alt="Logo" className="w-40 h-auto" />
        </div>
        <div className='font-bold text-sm tracking-wider mb-2'>{invoiceData}</div>
        <div className='grid grid-cols-2 mb-10 w-full'>
          <div className='flex flex-col justify-start items-start'>
            <span className='font-bold tracking-wider uppercase text-xl text-blue-900'>SC Software</span>
            <span className='flex'><p className='font-bold'>Nome:</p>{company.name}</span>
            <span className='flex'><p className='font-bold'>Nuit:</p>{company.nuit}</span>
            <span className='flex'><p className='font-bold'>Endereço:</p>{company.address}</span>
            <span className='flex'><p className='font-bold'></p>{company.city}/{company.country}</span>
            <span className='flex'><p className='font-bold'>Telefone:</p>{company.phone}</span>
            <span className='flex'><p className='font-bold'>Email:</p>{company.email}</span>
          </div>
          <div className='flex flex-col justify-start items-end'>
            <span className='font-bold tracking-wider uppercase text-xl text-blue-900'>Cliente</span>
            <span className='flex gap-2'><p className='font-bold'>Nome:</p>{clientInfo.nome}</span>
            <span className='flex gap-6'><p className='font-bold'>Nif:</p>{clientInfo.nif}</span>
          </div>
        </div>
        <table className='fl min-w-full bg-blue-100 p-5 mt-3' width={620}>
          <thead className='bg-blue-900 w-full h-10'>
            <tr className='text-blue-50'>
              <td>Nº</td>
              <td>Item</td>
              <td>Qtd</td>
              <td>Preço</td>
              <td>Desconto</td>
              <td>Total</td>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className='h-8 border-blue-50 border'>
                <td>{index + 1}</td>
                <td>{item.descricao}</td>
                <td>{item.quantity}</td>
                <td>{item.price}</td>
                <td>{item.discount}</td>
                <td>{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <footer id="footer" className='absolute bottom-0 w-full p-5'>
          <div className='w-full h-1 bg-blue-900'></div>
          <div className='flex text-xs justify-between'>
            <p>Fatura gerada por computador: CS Software SaaS</p>
            <p>{invoiceData}</p>
          </div>
        </footer>
      </div>
      <button onClick={generatePDF} className='fixed top-2 right-16 bg-blue-500 text-white px-4 py-2 rounded'>
        <PrinterFilled /> Imprimir
      </button>
    </>
  );
};
