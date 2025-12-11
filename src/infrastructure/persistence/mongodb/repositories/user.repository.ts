import { UserModel } from '@infrastructure/persistence/mongodb/schemas/user.schema';
import { IUserRepository } from '@domain/user/repositories/user.repository.interface';
import { User } from '@domain/user/entities/user.entity';
import { logger } from '@shared/observability/logger';

export class UserRepository implements IUserRepository {
    async findById(userId: string): Promise<User | null> {
        try {
            const userDoc = await UserModel.findById(userId).lean().exec();

            if (!userDoc) {
                return null;
            }

            // Map MongoDB document to domain entity
            return {
                id: userDoc._id,
                username: userDoc.username,
                preferences: {
                    favoriteGenres: userDoc.preferences.favoriteGenres as any[], // MongoDB stores as strings
                    dislikedGenres: userDoc.preferences.dislikedGenres as any[],
                },
                watchHistory: userDoc.watchHistory,
            };
        } catch (error) {
            logger.error('Error finding user by ID', { userId, error });
            throw error;
        }
    }

    async save(user: User): Promise<void> {
        try {
            await UserModel.findByIdAndUpdate(
                user.id,
                {
                    username: user.username,
                    preferences: user.preferences,
                    watchHistory: user.watchHistory,
                },
                { upsert: true, new: true }
            );

            logger.debug('User saved', { userId: user.id });
        } catch (error) {
            logger.error('Error saving user', { userId: user.id, error });
            throw error;
        }
    }
}
