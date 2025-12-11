import { Request, Response } from 'express';
import { isDatabaseHealthy } from '@infrastructure/persistence/mongodb/connection';
import { RedisClient } from '@infrastructure/cache/redis-client';

export class HealthController {
  async check(_req: Request, res: Response): Promise<void> {
    const dbHealthy = isDatabaseHealthy();
    const redisHealthy = RedisClient.isHealthy();

    const isHealthy = dbHealthy && redisHealthy;

    res.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: dbHealthy ? 'up' : 'down',
        redis: redisHealthy ? 'up' : 'down',
      },
    });
  }
}


