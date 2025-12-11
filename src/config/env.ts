import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  
  MONGODB_URI: z.string().url(),
  MONGODB_MIN_POOL_SIZE: z.string().transform(Number).default('10'),
  MONGODB_MAX_POOL_SIZE: z.string().transform(Number).default('50'),
  
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  REDIS_MAX_RETRIES: z.string().transform(Number).default('3'),
  REDIS_MIN_POOL_SIZE: z.string().transform(Number).default('5'),
  REDIS_MAX_POOL_SIZE: z.string().transform(Number).default('20'),
  
  CACHE_TTL_SECONDS: z.string().transform(Number).default('86400'),
  MAX_LIST_SIZE: z.string().transform(Number).default('500'),
  
  QUEUE_NAME: z.string().default('mylist-events'),
  QUEUE_CONCURRENCY: z.string().transform(Number).default('5'),
  QUEUE_MAX_RETRIES: z.string().transform(Number).default('3'),
  
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('60000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

export type Env = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env);

