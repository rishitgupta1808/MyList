import Redis, { RedisOptions } from 'ioredis';
import { env } from './env';

export function createRedisConfig(): RedisOptions {
  return {
    maxRetriesPerRequest: env.REDIS_MAX_RETRIES,
    retryStrategy: (times: number) => {
      if (times > env.REDIS_MAX_RETRIES) {
        return null;
      }
      return Math.min(times * 100, 3000);
    },
    enableReadyCheck: true,
    enableOfflineQueue: false,
    lazyConnect: false,
  };
}

export function createRedisClient(): Redis {
  return new Redis(env.REDIS_URL, createRedisConfig());
}

