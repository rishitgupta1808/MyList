import { Request, Response, NextFunction } from 'express';
import { logger } from '@shared/observability/logger';
import { UnauthorizedError } from '@shared/errors/domain.error';
import { UserRepository } from '@infrastructure/persistence/mongodb/repositories/user.repository';
import { UserCacheService } from '@infrastructure/cache/user-cache.service';

export interface AuthRequest extends Request {
  userId: string;
}

// Valid user ID pattern: alphanumeric, hyphens, underscores, periods
// Length: 1-128 characters
const USER_ID_PATTERN = /^[a-zA-Z0-9_.-]+$/;
const MAX_USER_ID_LENGTH = 128;
const MIN_USER_ID_LENGTH = 1;

// Singleton instances for performance
const userRepository = new UserRepository();
const userCache = new UserCacheService();

export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const userId = req.headers['x-user-id'] as string;

  if (!userId) {
    logger.warn('Missing x-user-id header', {
      path: req.path,
      method: req.method
    });
    throw new UnauthorizedError('x-user-id header is required');
  }

  // Validate userId is not empty or just whitespace
  if (typeof userId !== 'string' || userId.trim().length === 0) {
    logger.warn('Invalid x-user-id header: empty or whitespace', {
      userId,
      path: req.path,
      method: req.method
    });
    throw new UnauthorizedError('x-user-id header must be a valid non-empty string');
  }

  const trimmedUserId = userId.trim();

  // Validate length
  if (trimmedUserId.length < MIN_USER_ID_LENGTH || trimmedUserId.length > MAX_USER_ID_LENGTH) {
    logger.warn('Invalid x-user-id header: invalid length', {
      userId: trimmedUserId,
      length: trimmedUserId.length,
      path: req.path,
      method: req.method
    });
    throw new UnauthorizedError(`x-user-id must be between ${MIN_USER_ID_LENGTH} and ${MAX_USER_ID_LENGTH} characters`);
  }

  // Validate format (alphanumeric, hyphens, underscores, periods only)
  if (!USER_ID_PATTERN.test(trimmedUserId)) {
    logger.warn('Invalid x-user-id header: invalid format', {
      userId: trimmedUserId,
      path: req.path,
      method: req.method
    });
    throw new UnauthorizedError('x-user-id must contain only alphanumeric characters, hyphens, underscores, or periods');
  }

  // Validate user existence (with caching)
  validateUserExistence(trimmedUserId)
    .then((exists) => {
      if (!exists) {
        logger.warn('User does not exist', {
          userId: trimmedUserId,
          path: req.path,
          method: req.method
        });
        throw new UnauthorizedError('User does not exist');
      }

      (req as AuthRequest).userId = trimmedUserId;
      logger.debug('User authenticated', { userId: trimmedUserId });

      next();
    })
    .catch((error) => {
      next(error);
    });
}

async function validateUserExistence(userId: string): Promise<boolean> {
  // Check cache first
  const cachedExists = await userCache.checkUserExists(userId);

  if (cachedExists !== null) {
    // Cache hit
    return cachedExists;
  }

  // Cache miss - query database
  logger.debug('Checking user existence in database', { userId });
  const user = await userRepository.findById(userId);
  const exists = user !== null;

  // Update cache
  if (exists) {
    await userCache.cacheUserExists(userId);
  } else {
    await userCache.cacheUserNotExists(userId);
  }

  return exists;
}
