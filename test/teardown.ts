import { disconnectDatabase } from '../src/infrastructure/persistence/mongodb/connection';
import { RedisClient } from '../src/infrastructure/cache/redis-client';

export async function cleanup() {
  await disconnectDatabase();
  await RedisClient.disconnect();
}


