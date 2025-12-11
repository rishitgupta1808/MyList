import { redisClient } from './redis-client';
import { logger } from '@shared/observability/logger';

export class RedisCacheService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await redisClient.get(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Redis get error', { key, error });
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await redisClient.setex(key, ttlSeconds, serialized);
      } else {
        await redisClient.set(key, serialized);
      }
    } catch (error) {
      logger.error('Redis set error', { key, error });
    }
  }

  async del(key: string): Promise<void> {
    try {
      await redisClient.del(key);
    } catch (error) {
      logger.error('Redis del error', { key, error });
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis exists error', { key, error });
      return false;
    }
  }

  async zadd(key: string, score: number, member: string): Promise<void> {
    try {
      await redisClient.zadd(key, score, member);
    } catch (error) {
      logger.error('Redis zadd error', { key, error });
    }
  }

  async zrange(key: string, start: number, stop: number): Promise<string[]> {
    try {
      return await redisClient.zrange(key, start, stop);
    } catch (error) {
      logger.error('Redis zrange error', { key, error });
      return [];
    }
  }

  async zrem(key: string, member: string): Promise<void> {
    try {
      await redisClient.zrem(key, member);
    } catch (error) {
      logger.error('Redis zrem error', { key, error });
    }
  }

  async zcard(key: string): Promise<number> {
    try {
      return await redisClient.zcard(key);
    } catch (error) {
      logger.error('Redis zcard error', { key, error });
      return 0;
    }
  }

  async expire(key: string, seconds: number): Promise<void> {
    try {
      await redisClient.expire(key, seconds);
    } catch (error) {
      logger.error('Redis expire error', { key, error });
    }
  }
}

