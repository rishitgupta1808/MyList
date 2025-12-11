import { connectDatabase, disconnectDatabase } from '../src/infrastructure/persistence/mongodb/connection';
import { MyListModel } from '../src/infrastructure/persistence/mongodb/schemas/my-list.schema';
import { MovieModel } from '../src/infrastructure/persistence/mongodb/schemas/movie.schema';
import { TVShowModel } from '../src/infrastructure/persistence/mongodb/schemas/tv-show.schema';
import { UserModel } from '../src/infrastructure/persistence/mongodb/schemas/user.schema';
import { logger } from '../src/shared/observability/logger';

async function createIndexes() {
  try {
    logger.info('Starting database migrations...');

    await connectDatabase();

    logger.info('Creating indexes for MyList collection...');
    await MyListModel.collection.createIndex({ userId: 1 }, { unique: true, name: 'userId_unique' });
    await MyListModel.collection.createIndex({ 'items.contentId': 1 }, { name: 'items_contentId' });
    logger.info('✓ MyList indexes created');

    logger.info('Creating indexes for Movie collection...');
    await MovieModel.collection.createIndex({ title: 1 }, { name: 'title' });
    await MovieModel.collection.createIndex({ genres: 1 }, { name: 'genres' });
    await MovieModel.collection.createIndex({ releaseDate: -1 }, { name: 'releaseDate_desc' });
    logger.info('✓ Movie indexes created');

    logger.info('Creating indexes for TVShow collection...');
    await TVShowModel.collection.createIndex({ title: 1 }, { name: 'title' });
    await TVShowModel.collection.createIndex({ genres: 1 }, { name: 'genres' });
    logger.info('✓ TVShow indexes created');

    logger.info('Creating indexes for User collection...');
    await UserModel.collection.createIndex({ username: 1 }, { unique: true, name: 'username_unique' });
    logger.info('✓ User indexes created');

    logger.info('Database migrations completed successfully!');
    
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed', { error });
    process.exit(1);
  }
}

createIndexes();


