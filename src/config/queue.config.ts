import { ConnectionOptions, QueueOptions, WorkerOptions } from 'bullmq';
import { env } from './env';

export function createQueueConnection(): ConnectionOptions {
  const redisUrl = new URL(env.REDIS_URL);
  
  const connection: ConnectionOptions = {
    host: redisUrl.hostname,
    port: redisUrl.port ? Number.parseInt(redisUrl.port, 10) : 6379,
    maxRetriesPerRequest: null,
  };

  if (redisUrl.password) {
    connection.password = redisUrl.password;
  }

  return connection;
}

export function createQueueOptions(): QueueOptions {
  return {
    connection: createQueueConnection(),
    defaultJobOptions: {
      attempts: env.QUEUE_MAX_RETRIES,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: {
        count: 100,
        age: 86400,
      },
      removeOnFail: {
        count: 500,
      },
    },
  };
}

export function createWorkerOptions(): WorkerOptions {
  return {
    connection: createQueueConnection(),
    concurrency: env.QUEUE_CONCURRENCY,
    limiter: {
      max: 10,
      duration: 1000,
    },
  };
}

