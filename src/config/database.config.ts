import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '@shared/observability/logger';

export class DatabaseConfig {
  private static instance: DatabaseConfig;
  private isConnected = false;

  private constructor() {}

  static getInstance(): DatabaseConfig {
    if (!DatabaseConfig.instance) {
      DatabaseConfig.instance = new DatabaseConfig();
    }
    return DatabaseConfig.instance;
  }

  async connect(): Promise<void> {
    if (this.isConnected) {
      logger.info('Database already connected');
      return;
    }

    try {
      const connectionOptions: mongoose.ConnectOptions = {
        minPoolSize: env.MONGODB_MIN_POOL_SIZE,
        maxPoolSize: env.MONGODB_MAX_POOL_SIZE,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        connectTimeoutMS: 10000,
      };

      logger.info('Attempting to connect to MongoDB...', {
        uri: this.maskConnectionString(env.MONGODB_URI),
      });

      await mongoose.connect(env.MONGODB_URI, connectionOptions);

      this.isConnected = true;
      logger.info('MongoDB connected successfully');

      mongoose.connection.on('error', (error) => {
        logger.error('MongoDB connection error', { error });
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
        this.isConnected = false;
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Failed to connect to MongoDB', {
        error: errorMessage,
        code: (error as { code?: string })?.code,
        codeName: (error as { codeName?: string })?.codeName,
        hint: 'Check your MONGODB_URI - ensure username/password are correct and special characters are URL-encoded',
      });
      throw error;
    }
  }

  private maskConnectionString(uri: string): string {
    try {
      const url = new URL(uri);
      if (url.password) {
        url.password = '***';
      }
      if (url.username) {
        url.username = url.username.substring(0, 2) + '***';
      }
      return url.toString();
    } catch {
      return uri.replace(/:[^:@]+@/, ':***@');
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      logger.info('MongoDB disconnected successfully');
    } catch (error) {
      logger.error('Failed to disconnect from MongoDB', { error });
      throw error;
    }
  }

  getConnection(): mongoose.Connection {
    return mongoose.connection;
  }

  isHealthy(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }
}

export const databaseConfig = DatabaseConfig.getInstance();

