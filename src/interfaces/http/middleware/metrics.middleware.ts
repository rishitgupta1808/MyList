import { Request, Response, NextFunction } from 'express';
import { metricsService } from '@shared/observability/metrics';

export function metricsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const success = res.statusCode < 400;
    const endpoint = `${req.method} ${req.route?.path || req.path}`;
    
    metricsService.recordRequest(endpoint, duration, success);
  });

  next();
}


