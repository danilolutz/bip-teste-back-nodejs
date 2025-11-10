import mongoose from 'mongoose';
import config from '../config/environment.js';

mongoose.set('strictQuery', true);

export const connectMongo = async () => {
  await mongoose.connect(config.mongoUri);
  return mongoose.connection;
};

export const disconnectMongo = async () => mongoose.connection.close();
