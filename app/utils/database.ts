// utils/database.ts

import { Sequelize } from 'sequelize';
import { config } from 'dotenv';

// Carregar as variáveis de ambiente do arquivo .env
config();

// Configurar o Sequelize para conectar ao banco de dados MySQL
const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE as string,  // Nome do banco de dados
  process.env.MYSQL_USER as string,      // Usuário do banco de dados
  process.env.MYSQL_PASSWORD as string,  // Senha do banco de dados
  {
    host: process.env.MYSQL_HOST,        // Host do banco de dados (por exemplo, localhost)
    dialect: 'mysql',                    // Tipo do banco de dados
    logging: console.log,                // Habilitar logging para depuração (opcional)
  }
);

// Verificar se estamos em desenvolvimento
const isDevelopment = process.env.NODE_ENV === 'development';

// Testar a conexão com o banco de dados antes de sincronizar
sequelize.authenticate()
  .then(() => {
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
    // Sincronizar as tabelas com o banco de dados
    return sequelize.sync({ force: isDevelopment });
  })
  .then(() => {
    console.log(`Tabelas sincronizadas${isDevelopment ? ' (forçado)' : ''} com sucesso.`);
  })
  .catch((err) => {
    console.error('Erro ao conectar ou sincronizar com o banco de dados:', err);
  });

export default sequelize;
