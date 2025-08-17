// components/BuscarSerieEmVigot.tsx
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { decode, JwtPayload } from 'jsonwebtoken';

interface SerieEmVigor {
  id: number;
  serie_id: number;
  empresa_id: number;
  descricao: string;
  ano: number;
}

interface DecodedToken extends JwtPayload {
  empresa_id: number;
  empresa: any;
  id: number;
  perfil: string;
  email: string;
  nome: string;
  posicao: string;
  empresas: string;
}

const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;

interface BuscarSerieEmVigorProps {
  onSerieCarregada: (serie: SerieEmVigor | null) => void; // Callback para notificar o componente pai
}

const BuscarSerieEmVigor: React.FC<BuscarSerieEmVigorProps> = ({ onSerieCarregada }) => {
  const [idEmpresa, setIdEmpresa] = useState<number | null>(null);
  const [serieEmVigor, setSerieEmVigor] = useState<SerieEmVigor | null>(null);
  const [usuario, setUsuario] = useState<DecodedToken | null>(null);

  const fetchWithToken = useCallback(async (url: string, options: any = {}) => {
    const token = localStorage.getItem('user');
    const defaultHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };
    const mergedOptions = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      }
    };
    try {
      const response = await fetch(url, mergedOptions);

      if (!response.ok) {
        const message = await response.json();
        throw new Error(message.message);
      }
      const data = await response.json();
      return data;
    } catch (error: any) {
      message.error(error.message || 'Erro ao fazer pedido.');
      throw error;
    }
  }, []);

  const buscarSerieEmVigor = useCallback(async () => {
    if (!idEmpresa) return;
    try {
      const data = await fetchWithToken(`${URL_BASE}/serieEmVigor/empresa/${idEmpresa}`);
      if (data && data.length > 0) {
        setSerieEmVigor(data[0]);
        onSerieCarregada(data[0]); // Notifica o componente pai
      } else {
        setSerieEmVigor(null);
        onSerieCarregada(null); // Notifica o componente pai
      }
    } catch (error: any) {
      if (error.message !== 'No SerieEmVigor found for this empresa_id') {
        console.error("Erro ao carregar as séries em vigor:", error);
        message.error("Erro ao carregar as séries em vigor.");
      }
      setSerieEmVigor(null);
      onSerieCarregada(null); // Notifica o componente pai mesmo em caso de erro
    }
  }, [idEmpresa, fetchWithToken, onSerieCarregada]);

  useEffect(() => {
    const token = localStorage.getItem("user");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          setIdEmpresa(decodedUser.empresa_id);
          setUsuario(decodedUser);
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
  }, []);


  useEffect(() => {
    const token = localStorage.getItem("user");
    const companyData = localStorage.getItem("companyData");
    if (token) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser.isAdmin === false) {

          setIdEmpresa(decodedUser.empresa_id);
          setUsuario(decodedUser);

          console.log(decodedUser.empresa.id)
          return;

        }
        if (companyData) {

          const companyDataJson = JSON.parse(companyData);
          console.log("dados", companyDataJson)
          console.log(companyDataJson)
          setIdEmpresa(companyDataJson.id);
          setUsuario(companyDataJson.admin_id);
          return;
        }

      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }


  }, []);

  useEffect(() => {
    buscarSerieEmVigor();
  }, [buscarSerieEmVigor]);

  return null; // Este componente não renderiza nada diretamente
};

export default BuscarSerieEmVigor;