import { Sequelize } from 'sequelize';
import { configVariables } from '../config/variables.config.js';

export const sequelize = new Sequelize(
  configVariables.dbName,
  configVariables.dbUser,
  configVariables.dbPassword,
  {
      host: configVariables.dbServer,
      dialect: 'postgres',
      logging: false,
      port: configVariables.dbPort,  
      dialectOptions: {
      ssl: {
        require: true,      
        rejectUnauthorized: false, 
      },
    },
    }
);
