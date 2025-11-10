import dotenv from 'dotenv';

dotenv.config();

const buildConfig = () => ({
  env: process.env.NODE_ENV || 'development',
  isTest: process.env.NODE_ENV === 'test',
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/desafio',
  jwtSecret: process.env.JWT_SECRET || 'change-me',
});

const config = buildConfig();

export default config;
