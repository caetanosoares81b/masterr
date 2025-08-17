import { DataTypes, Model } from 'sequelize';
import sequelize from '../utils/database';


class Empresa extends Model {}

Empresa.init({
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  codigo: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  descricao: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  nuit: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  logotipoUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  capitalSocial: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  morada: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  provincia: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  cidade: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  bairro: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  numero: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  website: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  telefones: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  banco: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  numeroConta: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  nib: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  iban: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  swift: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  serieTrabalho: {
    type: DataTypes.STRING,
    defaultValue: 'Default',
  },
}, {
  sequelize,
  modelName: 'Empresa',
  tableName: 'empresas',
  timestamps: true,
});

export default Empresa;
