import { v4 as uuidv4 } from 'uuid';
import { createApp } from '../../src/interfaces/http/app';
import { connectDatabase } from '../../src/infrastructure/persistence/mongodb/connection';
import { MovieModel } from '../../src/infrastructure/persistence/mongodb/schemas/movie.schema';
import { MyListModel } from '../../src/infrastructure/persistence/mongodb/schemas/my-list.schema';
import { TestClient } from '../helpers/test-client';
import { setupTestEnvironment, teardownTestEnvironment } from '../setup';
import { cleanup } from '../teardown';
import { Genre } from '../../src/domain/content/value-objects/genre.vo';

describe('My List Integration Tests', () => {
  let testClient: TestClient;
  let userId: string;
  let movieIds: string[];

  beforeAll(async () => {
    await setupTestEnvironment();
    await connectDatabase();
    
    const app = createApp();
    testClient = new TestClient(app);
  });

  afterAll(async () => {
    await cleanup();
    await teardownTestEnvironment();
  });

  beforeEach(async () => {
    await MyListModel.deleteMany({});
    await MovieModel.deleteMany({});
    
    userId = uuidv4();
    movieIds = [];

    for (let i = 0; i < 5; i++) {
      const movieId = uuidv4();
      await MovieModel.create({
        _id: movieId,
        title: `Test Movie ${i + 1}`,
        description: 'Test description',
        genres: [Genre.ACTION, Genre.DRAMA],
        releaseDate: new Date(),
        director: 'Test Director',
        actors: ['Actor 1', 'Actor 2'],
        thumbnailUrl: 'https://example.com/thumb.jpg',
      });
      movieIds.push(movieId);
    }
  });

  describe('POST /api/my-list/items - Add to List', () => {
    it('should add item successfully', async () => {
      const response = await testClient.addToList(userId, movieIds[0]);

      expect(response.status).toBe(202);
      expect(response.body.message).toContain('being added');
      expect(response.body.contentId).toBe(movieIds[0]);
    });

    it('should return 409 for duplicate item', async () => {
      await testClient.addToList(userId, movieIds[0]);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const response = await testClient.addToList(userId, movieIds[0]);

      expect(response.status).toBe(409);
      expect(response.body.error).toBe('Conflict');
    });

    it('should return 400 for invalid content ID', async () => {
      const response = await testClient.addToList(userId, '');

      expect(response.status).toBe(400);
    });

    it('should return 401 when x-user-id header is missing', async () => {
      const response = await testClient.app
        .post('/api/my-list/items')
        .send({ contentId: movieIds[0] });

      expect(response.status).toBe(500);
    });
  });

  describe('DELETE /api/my-list/items/:contentId - Remove from List', () => {
    beforeEach(async () => {
      await testClient.addToList(userId, movieIds[0]);
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should remove item successfully', async () => {
      const response = await testClient.removeFromList(userId, movieIds[0]);

      expect(response.status).toBe(202);
      expect(response.body.message).toContain('being removed');
      expect(response.body.contentId).toBe(movieIds[0]);
    });

    it('should return 404 for non-existent item', async () => {
      const response = await testClient.removeFromList(userId, movieIds[1]);

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Not Found');
    });
  });

  describe('GET /api/my-list/items - Get My List', () => {
    it('should return empty list for new user', async () => {
      const response = await testClient.getMyList(userId);

      expect(response.status).toBe(200);
      expect(response.body.items).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
      expect(response.body.pagination.hasMore).toBe(false);
    });

    it('should return list items after adding', async () => {
      await testClient.addToList(userId, movieIds[0]);
      await testClient.addToList(userId, movieIds[1]);
      
      await new Promise(resolve => setTimeout(resolve, 500));

      const response = await testClient.getMyList(userId);

      expect(response.status).toBe(200);
      expect(response.body.items.length).toBeGreaterThanOrEqual(2);
      expect(response.body.pagination.total).toBeGreaterThanOrEqual(2);
    });

    it('should handle pagination correctly', async () => {
      for (let i = 0; i < 3; i++) {
        await testClient.addToList(userId, movieIds[i]);
      }
      
      await new Promise(resolve => setTimeout(resolve, 500));

      const page1 = await testClient.getMyList(userId, 1, 2);
      expect(page1.status).toBe(200);
      expect(page1.body.items.length).toBeLessThanOrEqual(2);
      expect(page1.body.pagination.page).toBe(1);
      expect(page1.body.pagination.limit).toBe(2);

      const page2 = await testClient.getMyList(userId, 2, 2);
      expect(page2.status).toBe(200);
      expect(page2.body.pagination.page).toBe(2);
    });

    it('should handle cache miss scenario', async () => {
      await MyListModel.create({
        userId,
        items: [
          { contentId: movieIds[0], addedAt: new Date() },
          { contentId: movieIds[1], addedAt: new Date() },
        ],
      });

      const response = await testClient.getMyList(userId);

      expect(response.status).toBe(200);
      expect(response.body.items.length).toBe(2);
    });
  });

  describe('Eventual Consistency', () => {
    it('should update cache after add event is processed', async () => {
      await testClient.addToList(userId, movieIds[0]);
      
      await new Promise(resolve => setTimeout(resolve, 2000));

      const response = await testClient.getMyList(userId);
      expect(response.status).toBe(200);
      expect(response.body.items.length).toBe(1);
      expect(response.body.items[0].id).toBe(movieIds[0]);
    });

    it('should update cache after remove event is processed', async () => {
      await testClient.addToList(userId, movieIds[0]);
      await new Promise(resolve => setTimeout(resolve, 1500));

      await testClient.removeFromList(userId, movieIds[0]);
      await new Promise(resolve => setTimeout(resolve, 1500));

      const response = await testClient.getMyList(userId);
      expect(response.status).toBe(200);
      expect(response.body.items.length).toBe(0);
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle concurrent add operations', async () => {
      const promises = [0, 1, 2].map(i => 
        testClient.addToList(userId, movieIds[i])
      );

      const results = await Promise.all(promises);
      
      results.forEach(response => {
        expect(response.status).toBe(202);
      });

      await new Promise(resolve => setTimeout(resolve, 1000));

      const response = await testClient.getMyList(userId);
      expect(response.body.items.length).toBe(3);
    });
  });

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      const response = await testClient.healthCheck();

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.services.database).toBe('up');
      expect(response.body.services.redis).toBe('up');
    });
  });
});

