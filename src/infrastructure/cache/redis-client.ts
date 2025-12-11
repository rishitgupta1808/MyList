import Redis from 'ioredis';
import { createRedisClient } from '@config/redis.config';
import { logger } from '@shared/observability/logger';

class RedisClient {
  private static instance: Redis | null = null;

  static getInstance(): Redis {
    if (!RedisClient.instance) {
      RedisClient.instance = createRedisClient();

      RedisClient.instance.on('connect', () => {
        logger.info('Redis connected');
      });

      RedisClient.instance.on('error', (error) => {
        logger.error('Redis error', { error });
      });

      RedisClient.instance.on('close', () => {
        logger.warn('Redis connection closed');
      });
    }

    return RedisClient.instance;
  }

  static async disconnect(): Promise<void> {
    if (RedisClient.instance) {
      await RedisClient.instance.quit();
      RedisClient.instance = null;
      logger.info('Redis disconnected');
    }
  }

  static isHealthy(): boolean {
    return RedisClient.instance?.status === 'ready';
  }
}

export const redisClient = RedisClient.getInstance();
export { RedisClient };


