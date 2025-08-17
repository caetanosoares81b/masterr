/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config) => {
      // Desabilitar avisos críticos de dependências dinâmicas
      config.module.exprContextCritical = false;
      return config;
    },
  };
  
  export default nextConfig;
  