import { Request, Response, NextFunction } from 'express';
import { MyListService } from '@services/my-list.service';
import { MyListRepository } from '@infrastructure/persistence/mongodb/repositories/my-list.repository';
import { ContentRepository } from '@infrastructure/persistence/mongodb/repositories/content.repository';
import { MyListCacheService } from '@infrastructure/cache/my-list-cache.service';
import { EventBusService } from '@infrastructure/messaging/event-bus.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '@shared/observability/logger';

export class MyListController {
  private service: MyListService;

  constructor() {
    const myListRepo = new MyListRepository();
    const contentRepo = new ContentRepository();
    const cacheService = new MyListCacheService();
    const eventBus = new EventBusService();

    // Create service with dependencies
    this.service = new MyListService(
      myListRepo,
      contentRepo,
      cacheService,
      eventBus
    );
  }

  async addToList(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId } = req as AuthRequest;

      // Defensive check - should be caught by middleware
      if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        res.status(401).json({
          error: 'Unauthorized',
          message: 'Valid user ID is required',
        });
        return;
      }

      const body = req.body as { contentId?: string };

      if (!body.contentId || typeof body.contentId !== 'string') {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Content ID is required',
        });
        return;
      }

      const { contentId } = body;
      logger.info('Add to list request', { userId, contentId });

      await this.service.addToList(userId, contentId);

      res.status(202).json({
        message: 'Item is being added to your list',
        contentId,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeFromList(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId } = req as AuthRequest;

      // Defensive check - should be caught by middleware
      if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        res.status(401).json({
          error: 'Unauthorized',
          message: 'Valid user ID is required',
        });
        return;
      }

      const contentId = req.params.contentId;

      if (!contentId || typeof contentId !== 'string') {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Content ID is required',
        });
        return;
      }

      logger.info('Remove from list request', { userId, contentId });

      // Simple service call
      await this.service.removeFromList(userId, contentId);

      res.status(202).json({
        message: 'Item is being removed from your list',
        contentId,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyList(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId } = req as AuthRequest;

      // Defensive check - should be caught by middleware
      if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        res.status(401).json({
          error: 'Unauthorized',
          message: 'Valid user ID is required',
        });
        return;
      }

      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;

      logger.info('Get list request', { userId, page, limit });

      // Simple service call
      const result = await this.service.getMyList(userId, page, limit);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

