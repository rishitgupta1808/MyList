import { v4 as uuidv4 } from 'uuid';
import { connectDatabase, disconnectDatabase } from '../src/infrastructure/persistence/mongodb/connection';
import { MovieModel } from '../src/infrastructure/persistence/mongodb/schemas/movie.schema';
import { TVShowModel } from '../src/infrastructure/persistence/mongodb/schemas/tv-show.schema';
import { UserModel } from '../src/infrastructure/persistence/mongodb/schemas/user.schema';
import { MyListModel } from '../src/infrastructure/persistence/mongodb/schemas/my-list.schema';
import { Genre } from '../src/domain/content/value-objects/genre.vo';
import { logger } from '../src/shared/observability/logger';

const genres: string[] = Object.values(Genre);

function randomGenres(count: number = 2): string[] {
  const shuffled = [...genres].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function seedMovies(count: number): Promise<string[]> {
  logger.info(`Seeding ${count} movies...`);
  const movies = [];
  const directors = ['Christopher Nolan', 'Steven Spielberg', 'Quentin Tarantino', 'Martin Scorsese', 'Ridley Scott'];
  const actors = ['Tom Hanks', 'Meryl Streep', 'Leonardo DiCaprio', 'Brad Pitt', 'Jennifer Lawrence', 'Denzel Washington'];

  for (let i = 0; i < count; i++) {
    const id = uuidv4();
    const movieGenres = randomGenres(Math.floor(Math.random() * 3) + 1);
    movies.push({
      _id: id,
      title: `Movie ${i + 1} - ${movieGenres.join(', ')}`,
      description: `An exciting ${movieGenres[0]} movie that will keep you on the edge of your seat.`,
      genres: movieGenres,
      releaseDate: randomDate(new Date(2015, 0, 1), new Date()),
      director: directors[Math.floor(Math.random() * directors.length)],
      actors: actors.sort(() => 0.5 - Math.random()).slice(0, 3),
      thumbnailUrl: `https://picsum.photos/seed/${id}/300/450`,
    });
  }

  await MovieModel.insertMany(movies);
  logger.info(`Seeded ${count} movies`);
  return movies.map(m => m._id);
}

async function seedTVShows(count: number): Promise<string[]> {
  logger.info(`Seeding ${count} TV shows...`);
  const tvShows = [];
  const directors = ['David Fincher', 'Vince Gilligan', 'Christopher Nolan', 'Shonda Rhimes'];
  const actors = ['Bryan Cranston', 'Aaron Paul', 'Kit Harington', 'Emilia Clarke', 'Pedro Pascal'];

  for (let i = 0; i < count; i++) {
    const id = uuidv4();
    const showGenres = randomGenres(Math.floor(Math.random() * 3) + 1);
    const episodes = [];
    
    for (let season = 1; season <= 3; season++) {
      for (let ep = 1; ep <= 10; ep++) {
        episodes.push({
          episodeNumber: ep,
          seasonNumber: season,
          releaseDate: randomDate(new Date(2015, 0, 1), new Date()),
          director: directors[Math.floor(Math.random() * directors.length)],
          actors: actors.sort(() => 0.5 - Math.random()).slice(0, 3),
        });
      }
    }

    tvShows.push({
      _id: id,
      title: `TV Show ${i + 1} - ${showGenres.join(', ')}`,
      description: `A captivating ${showGenres[0]} series with multiple seasons.`,
      genres: showGenres,
      episodes,
      thumbnailUrl: `https://picsum.photos/seed/${id}/300/450`,
    });
  }

  await TVShowModel.insertMany(tvShows);
  logger.info(`Seeded ${count} TV shows`);
  return tvShows.map(tv => tv._id);
}

async function seedUsers(count: number): Promise<string[]> {
  logger.info(`Seeding ${count} users...`);
  const users = [];

  for (let i = 0; i < count; i++) {
    const id = uuidv4();
    const favoriteGenres = randomGenres(Math.floor(Math.random() * 3) + 2);
    const dislikedGenres = genres
      .filter(g => !favoriteGenres.includes(g))
      .sort(() => 0.5 - Math.random())
      .slice(0, 1);

    users.push({
      _id: id,
      username: `user${i + 1}`,
      preferences: {
        favoriteGenres,
        dislikedGenres,
      },
      watchHistory: [],
    });
  }

  await UserModel.insertMany(users);
  logger.info(`Seeded ${count} users`);
  return users.map(u => u._id);
}

async function seedMyLists(userIds: string[], contentIds: string[], count: number): Promise<void> {
  logger.info(`Seeding ${count} user lists...`);
  const lists = [];

  for (let i = 0; i < count; i++) {
    const userId = userIds[i % userIds.length];
    const itemCount = Math.floor(Math.random() * 20) + 5;
    const selectedContent = contentIds
      .sort(() => 0.5 - Math.random())
      .slice(0, itemCount);

    const items = selectedContent.map(contentId => ({
      contentId,
      addedAt: randomDate(new Date(2023, 0, 1), new Date()),
    }));

    lists.push({
      userId,
      items,
    });
  }

  await MyListModel.insertMany(lists);
  logger.info(`Seeded ${count} user lists`);
}

async function main() {
  try {
    logger.info('Starting data seeding...');
    await connectDatabase();

    await MovieModel.deleteMany({});
    await TVShowModel.deleteMany({});
    await UserModel.deleteMany({});
    await MyListModel.deleteMany({});
    logger.info('Cleared existing data');

    const movieIds = await seedMovies(500);
    const tvShowIds = await seedTVShows(200);
    const contentIds = [...movieIds, ...tvShowIds];
    const userIds = await seedUsers(100);

    await seedMyLists(userIds, contentIds, 50);

    logger.info('Data seeding completed successfully!');
    logger.info(`Total: ${movieIds.length} movies, ${tvShowIds.length} TV shows, ${userIds.length} users, 50 lists`);
    
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding data', { error });
    process.exit(1);
  }
}

main();

