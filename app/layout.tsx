import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AntdRegistry } from '@ant-design/nextjs-registry';
import "./globals.css";

import React from "react";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LoginProvider } from "./context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CS ERP SaaS",
  description: "Sistema de Gestao criado pela DEV.Pratico ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
         
      <body className={inter.className}>
      <LoginProvider>
      <ThemeProvider>
        <LanguageProvider>
        <AntdRegistry>
      {children}
    </AntdRegistry>
        </LanguageProvider>
      </ThemeProvider>
    </LoginProvider>
   </body>
 
    </html>
  );
}
