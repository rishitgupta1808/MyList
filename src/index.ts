import { createApp } from './interfaces/http/app';
import { connectDatabase, disconnectDatabase } from '@infrastructure/persistence/mongodb/connection';
import { RedisClient } from '@infrastructure/cache/redis-client';
import { env } from '@config/env';
import { logger } from '@shared/observability/logger';

async function startServer() {
  try {
    logger.info('Starting OTT My List service...');

    await connectDatabase();
    logger.info('Database connected');

    RedisClient.getInstance();
    logger.info('Redis connected');

    const app = createApp();
    
    const server = app.listen(env.PORT, () => {
      logger.info(`Server is running on port ${env.PORT}`);
      logger.info(`Health check: http://localhost:${env.PORT}/api/health`);
      logger.info(`Environment: ${env.NODE_ENV}`);
    });

    const shutdown = async () => {
      logger.info('Shutting down gracefully...');
      
      server.close(() => {
        logger.info('HTTP server closed');
      });

      await disconnectDatabase();
      await RedisClient.disconnect();
      
      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

startServer();

