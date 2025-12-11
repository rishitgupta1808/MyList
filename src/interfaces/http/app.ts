import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import routes from './routes';
import { loggerMiddleware } from './middleware/logger.middleware';
import { rateLimiter } from './middleware/rate-limit.middleware';
import { metricsMiddleware } from './middleware/metrics.middleware';
import { errorHandler } from './middleware/error-handler.middleware';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(compression());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  app.use(loggerMiddleware);
  app.use(metricsMiddleware);
  app.use(rateLimiter);

  app.use('/api', routes);

  app.use(errorHandler);

  return app;
}


