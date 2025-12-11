import { Job, Worker } from 'bullmq';
import { ItemAddedEvent, ItemRemovedEvent } from '../../../types/events.types';
import { MyListCacheService } from '@infrastructure/cache/my-list-cache.service';
import { ContentRepository } from '@infrastructure/persistence/mongodb/repositories/content.repository';
import { createWorkerOptions } from '@config/queue.config';
import { env } from '@config/env';
import { logger } from '@shared/observability/logger';

export class MyListEventProcessor {
  private worker: Worker;
  private cacheService: MyListCacheService;
  private contentRepository: ContentRepository;

  constructor() {
    this.cacheService = new MyListCacheService();
    this.contentRepository = new ContentRepository();

    this.worker = new Worker(
      env.QUEUE_NAME,
      async (job: Job) => this.processEvent(job),
      createWorkerOptions()
    );

    this.worker.on('completed', (job) => {
      logger.info('Job completed', { jobId: job.id, eventType: job.name });
    });

    this.worker.on('failed', (job, error) => {
      logger.error('Job failed', {
        jobId: job?.id,
        eventType: job?.name,
        error
      });
    });

    this.worker.on('error', (error) => {
      logger.error('Worker error', { error });
    });

    logger.info('Event processor started');
  }

  private async processEvent(job: Job): Promise<void> {
    const event = job.data;
    const eventType = event.type;

    logger.info('Processing event', { eventId: event.eventId, eventType });

    try {
      if (eventType === 'ItemAdded') {
        await this.handleItemAdded(event as ItemAddedEvent);
      } else if (eventType === 'ItemRemoved') {
        await this.handleItemRemoved(event as ItemRemovedEvent);
      } else {
        logger.warn('Unknown event type', { eventType });
      }
    } catch (error) {
      logger.error('Error processing event', { event, error });
      throw error;
    }
  }

  private async handleItemAdded(event: ItemAddedEvent): Promise<void> {
    const contentDetails = await this.contentRepository.findBasicInfoByIds([event.contentId]);

    if (contentDetails.length === 0) {
      logger.warn('Content not found', { contentId: event.contentId });
      return;
    }

    const content = contentDetails[0];
    await this.cacheService.addToCache(event.userId, {
      id: content.id,
      title: content.title,
      genres: content.genres,
      thumbnailUrl: content.thumbnailUrl,
      type: content.type,
      addedAt: event.addedAt,
    });

    logger.info('Item added event processed', {
      userId: event.userId,
      contentId: event.contentId
    });
  }

  private async handleItemRemoved(event: ItemRemovedEvent): Promise<void> {
    await this.cacheService.removeFromCache(event.userId, event.contentId);

    logger.info('Item removed event processed', {
      userId: event.userId,
      contentId: event.contentId
    });
  }

  async close(): Promise<void> {
    await this.worker.close();
    logger.info('Event processor stopped');
  }
}
