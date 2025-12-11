import { connectDatabase } from '@infrastructure/persistence/mongodb/connection';
import { MyListEventProcessor } from './processors/my-list-event.processor';
import { logger } from '@shared/observability/logger';

async function startWorker() {
  try {
    logger.info('Starting worker process...');

    await connectDatabase();

    const processor = new MyListEventProcessor();

    const shutdown = async () => {
      logger.info('Shutting down worker...');
      await processor.close();
      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

    logger.info('Worker is ready to process events');
  } catch (error) {
    logger.error('Failed to start worker', { error });
    process.exit(1);
  }
}

startWorker();

