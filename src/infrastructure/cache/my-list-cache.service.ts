import { Redis } from 'ioredis';
import { createRedisClient } from '@config/redis.config';
import { PaginatedListResponseDto } from '@application/my-list/dto/paginated-list.dto';
import { ListItemResponseDto } from '@application/my-list/dto/list-item-response.dto';
import { logger } from '@shared/observability/logger';

// Optimized cache using Redis Sorted Sets (ZSET)
export class MyListCacheService {
  private redis: Redis;
  private readonly CACHE_TTL = 43200; // 12 hours in seconds
  private readonly KEY_PREFIX = 'mylist:';

  constructor() {
    this.redis = createRedisClient();
  }

  // Get user's list with pagination using ZSET
  async getList(
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedListResponseDto | null> {
    // Validate userId
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      logger.error('Invalid userId in getList', { userId });
      return null;
    }

    const key = this.getKey(userId);
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    try {
      // Use pipeline for atomic operations
      const pipeline = this.redis.pipeline();
      pipeline.zrevrange(key, start, end); // Get items (newest first)
      pipeline.zcard(key); // Get total count

      const results = await pipeline.exec();

      if (!results) return null;

      const [itemsResult, countResult] = results;
      const items = itemsResult[1] as string[];
      const total = countResult[1] as number;

      if (items.length === 0) {
        return null; // Cache miss
      }

      // Parse JSON items
      const parsedItems: ListItemResponseDto[] = items.map(item => JSON.parse(item));

      logger.info('Cache hit', { userId, page, limit, found: items.length });

      return {
        items: parsedItems,
        pagination: {
          page,
          limit,
          total,
          hasMore: end < total - 1,
        },
      };
    } catch (error) {
      logger.error('Cache read error', { userId, error });
      return null; // Fail gracefully
    }
  }

  // Add single item to cache (eager update on write)
  async addToCache(userId: string, item: ListItemResponseDto): Promise<void> {
    // Validate userId
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      logger.error('Invalid userId in addToCache', { userId });
      return;
    }

    const key = this.getKey(userId);
    const score = item.addedAt.getTime(); // Use timestamp as score
    const member = JSON.stringify(item);

    try {
      const pipeline = this.redis.pipeline();
      pipeline.zadd(key, score, member); // Add item
      pipeline.expire(key, this.CACHE_TTL); // Refresh TTL
      await pipeline.exec();

      logger.info('Item added to cache', { userId, contentId: item.id });
    } catch (error) {
      logger.error('Cache add error', { userId, error });
    }
  }

  // Remove item from cache (eager update on write)
  async removeFromCache(userId: string, contentId: string): Promise<void> {
    // Validate userId
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      logger.error('Invalid userId in removeFromCache', { userId });
      return;
    }

    const key = this.getKey(userId);

    try {
      // Find and remove the item by contentId
      const allItems = await this.redis.zrevrange(key, 0, -1);

      for (const itemStr of allItems) {
        const item = JSON.parse(itemStr) as ListItemResponseDto;
        if (item.id === contentId) {
          await this.redis.zrem(key, itemStr);
          logger.info('Item removed from cache', { userId, contentId });
          break;
        }
      }
    } catch (error) {
      logger.error('Cache remove error', { userId, error });
    }
  }

  // Warm cache with full list (on cache miss)
  async warmCache(userId: string, items: ListItemResponseDto[]): Promise<void> {
    // Validate userId
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      logger.error('Invalid userId in warmCache', { userId });
      return;
    }

    const key = this.getKey(userId);

    try {
      // Delete old cache first
      await this.redis.del(key);

      if (items.length === 0) return;

      // Build ZADD arguments: [score1, member1, score2, member2, ...]
      const zaddArgs: (number | string)[] = [];
      for (const item of items) {
        zaddArgs.push(item.addedAt.getTime()); // score
        zaddArgs.push(JSON.stringify(item));  // member
      }

      const pipeline = this.redis.pipeline();
      pipeline.zadd(key, ...zaddArgs);
      pipeline.expire(key, this.CACHE_TTL);
      await pipeline.exec();

      logger.info('Cache warmed', { userId, itemCount: items.length });
    } catch (error) {
      logger.error('Cache warm error', { userId, error });
    }
  }

  // Invalidate entire cache for user
  async invalidate(userId: string): Promise<void> {
    // Validate userId
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      logger.error('Invalid userId in invalidate', { userId });
      return;
    }

    const key = this.getKey(userId);

    try {
      await this.redis.del(key);
      logger.info('Cache invalidated', { userId });
    } catch (error) {
      logger.error('Cache invalidate error', { userId, error });
    }
  }

  // Get cache stats for monitoring
  async getCacheStats(userId: string): Promise<{ exists: boolean; count: number; ttl: number }> {
    // Validate userId
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      logger.error('Invalid userId in getCacheStats', { userId });
      return { exists: false, count: 0, ttl: 0 };
    }

    const key = this.getKey(userId);

    try {
      const pipeline = this.redis.pipeline();
      pipeline.exists(key);
      pipeline.zcard(key);
      pipeline.ttl(key);

      const results = await pipeline.exec();
      if (!results) return { exists: false, count: 0, ttl: 0 };

      return {
        exists: (results[0][1] as number) === 1,
        count: results[1][1] as number,
        ttl: results[2][1] as number,
      };
    } catch (error) {
      logger.error('Cache stats error', { userId, error });
      return { exists: false, count: 0, ttl: 0 };
    }
  }

  private getKey(userId: string): string {
    return `${this.KEY_PREFIX}${userId}`;
  }
}
