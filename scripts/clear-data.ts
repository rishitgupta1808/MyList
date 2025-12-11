import { connectDatabase, disconnectDatabase } from '../src/infrastructure/persistence/mongodb/connection';
import { MovieModel } from '../src/infrastructure/persistence/mongodb/schemas/movie.schema';
import { TVShowModel } from '../src/infrastructure/persistence/mongodb/schemas/tv-show.schema';
import { UserModel } from '../src/infrastructure/persistence/mongodb/schemas/user.schema';
import { MyListModel } from '../src/infrastructure/persistence/mongodb/schemas/my-list.schema';
import { redisClient } from '../src/infrastructure/cache/redis-client';
import { logger } from '../src/shared/observability/logger';

async function main() {
  try {
    logger.info('Starting data cleanup...');
    await connectDatabase();

    await MovieModel.deleteMany({});
    logger.info('Cleared movies');

    await TVShowModel.deleteMany({});
    logger.info('Cleared TV shows');

    await UserModel.deleteMany({});
    logger.info('Cleared users');

    await MyListModel.deleteMany({});
    logger.info('Cleared my lists');

    await redisClient.flushdb();
    logger.info('Cleared Redis cache');

    logger.info('Data cleanup completed successfully!');
    
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Error clearing data', { error });
    process.exit(1);
  }
}

main();

