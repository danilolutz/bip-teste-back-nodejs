
import app from './app.js';
import config from './config/environment.js';
import { connectMongo } from './database/mongo.js';

const start = async () => {
  try {
    await connectMongo();
    app.listen(config.port, () => {
      console.log(`Servidor rodando na porta ${config.port}`);
    });
  } catch (error) {
    console.error('Erro ao iniciar o servidor', error);
    process.exit(1);
  }
};

start();
