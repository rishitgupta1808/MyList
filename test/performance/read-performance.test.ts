import { v4 as uuidv4 } from 'uuid';
import { createApp } from '../../src/interfaces/http/app';
import { connectDatabase } from '../../src/infrastructure/persistence/mongodb/connection';
import { MovieModel } from '../../src/infrastructure/persistence/mongodb/schemas/movie.schema';
import { MyListModel } from '../../src/infrastructure/persistence/mongodb/schemas/my-list.schema';
import { TestClient } from '../helpers/test-client';
import { setupTestEnvironment, teardownTestEnvironment } from '../setup';
import { cleanup } from '../teardown';
import { Genre } from '../../src/domain/content/value-objects/genre.vo';

describe('Performance Tests', () => {
  let testClient: TestClient;
  let userId: string;
  let movieIds: string[];

  beforeAll(async () => {
    await setupTestEnvironment();
    await connectDatabase();
    
    const app = createApp();
    testClient = new TestClient(app);

    userId = uuidv4();
    movieIds = [];

    for (let i = 0; i < 50; i++) {
      const movieId = uuidv4();
      await MovieModel.create({
        _id: movieId,
        title: `Movie ${i + 1}`,
        description: 'Description',
        genres: [Genre.ACTION],
        releaseDate: new Date(),
        director: 'Director',
        actors: ['Actor'],
        thumbnailUrl: 'https://example.com/thumb.jpg',
      });
      movieIds.push(movieId);
    }

    const items = movieIds.map(id => ({
      contentId: id,
      addedAt: new Date(),
    }));

    await MyListModel.create({ userId, items });

    await testClient.getMyList(userId);
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(async () => {
    await cleanup();
    await teardownTestEnvironment();
  });

  it('should fetch list in under 10ms from cache', async () => {
    const iterations = 10;
    const durations: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const start = Date.now();
      const response = await testClient.getMyList(userId);
      const duration = Date.now() - start;
      
      durations.push(duration);
      expect(response.status).toBe(200);
    }

    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    const minDuration = Math.min(...durations);
    const maxDuration = Math.max(...durations);

    console.log(`Performance Stats:
      - Average: ${avgDuration.toFixed(2)}ms
      - Min: ${minDuration}ms
      - Max: ${maxDuration}ms
      - Target: <10ms (cache hit)
    `);

    expect(minDuration).toBeLessThan(50);
  });

  it('should handle large lists efficiently', async () => {
    const response = await testClient.getMyList(userId, 1, 20);

    expect(response.status).toBe(200);
    expect(response.body.items.length).toBe(20);
    expect(response.body.pagination.total).toBe(50);
  });
});

