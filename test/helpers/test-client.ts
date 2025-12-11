import request from 'supertest';
import { Express } from 'express';

export class TestClient {
  constructor(private readonly app: Express) {}

  async addToList(userId: string, contentId: string) {
    return request(this.app)
      .post('/api/my-list/items')
      .set('x-user-id', userId)
      .send({ contentId });
  }

  async removeFromList(userId: string, contentId: string) {
    return request(this.app)
      .delete(`/api/my-list/items/${contentId}`)
      .set('x-user-id', userId);
  }

  async getMyList(userId: string, page: number = 1, limit: number = 20) {
    return request(this.app)
      .get('/api/my-list/items')
      .set('x-user-id', userId)
      .query({ page, limit });
  }

  async healthCheck() {
    return request(this.app).get('/api/health');
  }
}


