import { Queue } from 'bullmq';
import { MyListEvent } from '../../types/events.types';
import { createQueueOptions } from '@config/queue.config';
import { env } from '@config/env';
import { logger } from '@shared/observability/logger';
import { v4 as uuidv4 } from 'uuid';

export class EventBusService {
  private queue: Queue;

  constructor() {
    this.queue = new Queue(env.QUEUE_NAME, createQueueOptions());
    this.queue.on('error', (error) => {
      logger.error('Queue error', { error });
    });
  }

  async publish(event: MyListEvent): Promise<void> {
    try {
      const eventId = uuidv4();
      await this.queue.add(
        event.type,
        { ...event, eventId },
        {
          jobId: eventId,
          removeOnComplete: true,
        }
      );

      logger.info('Event published', { eventId, eventType: event.type });
    } catch (error) {
      logger.error('Failed to publish event', { event, error });
      throw error;
    }
  }

  async close(): Promise<void> {
    await this.queue.close();
    logger.info('Event bus closed');
  }
}


