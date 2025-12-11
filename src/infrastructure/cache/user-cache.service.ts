import { Redis } from 'ioredis';
import { createRedisClient } from '@config/redis.config';
import { logger } from '@shared/observability/logger';

export class UserCacheService {
    private redis: Redis;
    private readonly POSITIVE_CACHE_TTL = 86400; // 24 hours in seconds
    private readonly NEGATIVE_CACHE_TTL = 60; // 1 minute in seconds
    private readonly KEY_PREFIX = 'user:exists:';

    constructor() {
        this.redis = createRedisClient();
    }

    /**
     * Check if user exists in cache
     * @returns true if user exists, false if user doesn't exist, null if cache miss
     */
    async checkUserExists(userId: string): Promise<boolean | null> {
        const key = this.getKey(userId);

        try {
            const cached = await this.redis.get(key);

            if (cached === null) {
                logger.debug('User existence cache miss', { userId });
                return null; // Cache miss
            }

            const exists = cached === '1';
            logger.debug('User existence cache hit', { userId, exists });
            return exists;
        } catch (error) {
            logger.error('User cache read error', { userId, error });
            return null; // Fail gracefully, trigger DB lookup
        }
    }

    /**
     * Cache that user exists (24-hour TTL)
     */
    async cacheUserExists(userId: string): Promise<void> {
        const key = this.getKey(userId);

        try {
            await this.redis.setex(key, this.POSITIVE_CACHE_TTL, '1');
            logger.debug('User existence cached (positive)', { userId, ttl: this.POSITIVE_CACHE_TTL });
        } catch (error) {
            logger.error('User cache write error (positive)', { userId, error });
        }
    }

    /**
     * Cache that user doesn't exist (1-minute TTL to prevent repeated lookups)
     */
    async cacheUserNotExists(userId: string): Promise<void> {
        const key = this.getKey(userId);

        try {
            await this.redis.setex(key, this.NEGATIVE_CACHE_TTL, '0');
            logger.debug('User existence cached (negative)', { userId, ttl: this.NEGATIVE_CACHE_TTL });
        } catch (error) {
            logger.error('User cache write error (negative)', { userId, error });
        }
    }

    /**
     * Invalidate user existence cache (e.g., when user is created/deleted)
     */
    async invalidateUserCache(userId: string): Promise<void> {
        const key = this.getKey(userId);

        try {
            await this.redis.del(key);
            logger.debug('User existence cache invalidated', { userId });
        } catch (error) {
            logger.error('User cache invalidate error', { userId, error });
        }
    }

    private getKey(userId: string): string {
        return `${this.KEY_PREFIX}${userId}`;
    }
}
