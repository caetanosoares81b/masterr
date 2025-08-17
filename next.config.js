// next.config.js

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
    MYSQL_DATABASE: process.env.MYSQL_DATABASE,
    MYSQL_USER: process.env.MYSQL_USER,
    MYSQL_PASSWORD: process.env.MYSQL_PASSWORD,
    MYSQL_HOST: process.env.MYSQL_HOST,
    JWT_SECRET: process.env.JWT_SECRET,
  },
  webpack: (config) => {
    // Desativar avisos críticos de dependências dinâmicas
    config.module.exprContextCritical = false;
    return config;
  },
};

module.exports = nextConfig;
