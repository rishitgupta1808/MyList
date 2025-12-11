import { Request, Response, NextFunction } from 'express';
import {
  DomainError,
  DuplicateItemError,
  MaxListSizeExceededError,
  ItemNotFoundError,
  ValidationError,
  UnauthorizedError,
  AuthenticationError,
} from '@shared/errors/domain.error';
import { logger } from '@shared/observability/logger';

export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error('Request error', {
    error: error.message,
    stack: error.stack,
    name: error.name,
  });

  // Handle authentication/authorization errors
  if (error instanceof UnauthorizedError || error instanceof AuthenticationError) {
    res.status(401).json({
      error: 'Unauthorized',
      message: error.message,
    });
    return;
  }

  if (error instanceof ValidationError) {
    res.status(400).json({
      error: 'Validation Error',
      message: error.message,
    });
    return;
  }

  if (error instanceof DuplicateItemError) {
    res.status(409).json({
      error: 'Conflict',
      message: error.message,
    });
    return;
  }

  if (error instanceof MaxListSizeExceededError) {
    res.status(400).json({
      error: 'Bad Request',
      message: error.message,
    });
    return;
  }

  if (error instanceof ItemNotFoundError) {
    res.status(404).json({
      error: 'Not Found',
      message: error.message,
    });
    return;
  }

  if (error instanceof DomainError) {
    res.status(400).json({
      error: 'Domain Error',
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
  });
}


