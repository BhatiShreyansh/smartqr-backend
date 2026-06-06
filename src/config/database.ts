import mongoose from 'mongoose';
import { logger } from '../utils/logger';

const MAX_RETRIES = 5;
const RETRY_DELAY = 5000;

export const connectDatabase = async (): Promise<void> => {
  let retries = 0;

  const connect = async (): Promise<void> => {
    try {
      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) {
        throw new Error('MONGODB_URI is not defined in environment variables');
      }

      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      logger.info('✅ MongoDB Atlas connected successfully');

      mongoose.connection.on('disconnected', () => {
        logger.warn('⚠️ MongoDB disconnected. Attempting reconnect...');
        setTimeout(connect, RETRY_DELAY);
      });

      mongoose.connection.on('error', (err) => {
        logger.error('❌ MongoDB connection error:', err);
      });
    } catch (error) {
      retries++;
      logger.error(`❌ MongoDB connection failed (attempt ${retries}/${MAX_RETRIES}):`, error);

      if (retries < MAX_RETRIES) {
        logger.info(`⏳ Retrying in ${RETRY_DELAY / 1000}s...`);
        await new Promise((res) => setTimeout(res, RETRY_DELAY));
        await connect();
      } else {
        logger.error('💀 Max retries reached. Exiting process.');
        process.exit(1);
      }
    }
  };

  await connect();
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
  logger.info('🔌 MongoDB disconnected cleanly');
};
