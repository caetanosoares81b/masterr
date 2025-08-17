"use client";

import { jwtDecode, JwtPayload } from 'jwt-decode';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface DecodedToken extends JwtPayload{
  id: number;
  email: string;
  pacote: string;
  exp: number;
  empresaId?: number | null;
  iat: number;
  nome: string;
  sub: string;
}

interface LoginContextProps {
  isAuthenticated: boolean;
  userId: number | null;
  userRole: string | null;
  userEmail: string | null;
  empresaId: number | null;
  login: (token: string) => void;
  logout: () => void;
    token: string | null;
}

const LoginContext = createContext<LoginContextProps | undefined>(undefined);

export const useLogin = () => {
  const context = useContext(LoginContext);
  if (!context) {
    throw new Error('useLogin must be used within a LoginProvider');
  }
  return context;
};

export const LoginProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [empresaId, setEmpresaId] = useState<number | null>(null);
 const [token, setToken] = useState<string | null>(null);


  useEffect(() => {
      const storedToken = localStorage.getItem('user');
    if (storedToken) {
          setToken(storedToken);
          try {
                const decoded = jwtDecode<DecodedToken>(storedToken);

              if (decoded.exp * 1000 < Date.now()) {
                console.log("Token expired, logging out...");
                localStorage.removeItem('user'); // remove expired token
                  setIsAuthenticated(false);
                  setUserId(null);
                  setUserRole(null);
                  setUserEmail(null);
                  setEmpresaId(null);
                  setToken(null);
                  return;
              }

                setUserId(decoded.id);
                setUserRole(decoded.pacote);
                setUserEmail(decoded.email);
                setEmpresaId(decoded.empresaId ?? null);
              setIsAuthenticated(true);
          } catch (error) {
              console.error('Erro ao decodificar o token:', error);
              localStorage.removeItem('user');
              setIsAuthenticated(false);
              setUserId(null);
              setUserRole(null);
              setUserEmail(null);
              setEmpresaId(null);
               setToken(null);
          }
      }
  }, []);

  const login = (token: string) => {
     if (typeof token !== 'string' || token.trim() === '') {
          throw new Error("InvalidTokenError: Token inválido: deve ser uma string não vazia");
    }
    localStorage.setItem('user', token);
       setToken(token)
    setIsAuthenticated(true);
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      setUserId(decoded.id);
      setUserRole(decoded.pacote);
      setUserEmail(decoded.email);
      setEmpresaId(decoded.empresaId ?? null);
    } catch (error) {
      console.error('Erro ao decodificar o token durante o login:', error);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUserId(null);
    setUserRole(null);
    setUserEmail(null);
    setEmpresaId(null);
    setToken(null);
  };

  return (
    <LoginContext.Provider value={{
      isAuthenticated,
      userId,
      userRole,
      userEmail,
      empresaId,
      login,
      logout,
      token
    }}>
      {children}
    </LoginContext.Provider>
  );
};