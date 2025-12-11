import { IMyListService } from './interfaces/my-list.service.interface';
import { PaginatedListResponseDto } from '@application/my-list/dto/paginated-list.dto';
import { ListItemResponseDto } from '@application/my-list/dto/list-item-response.dto';
import { IMyListRepository } from '@domain/my-list/repositories/my-list.repository.interface';
import { MyListEntity } from '@domain/my-list/entities/my-list.entity';
import { MyListItemVO } from '@domain/my-list/value-objects/my-list-item.vo';
import { IContentRepository } from '@domain/content/repositories/content.repository.interface';
import { MyListCacheService } from '@infrastructure/cache/my-list-cache.service';
import { EventBusService } from '@infrastructure/messaging/event-bus.service';
import { ItemAddedEvent, ItemRemovedEvent } from '../types/events.types';
import {
    DuplicateItemError,
    MaxListSizeExceededError,
    ItemNotFoundError,
} from '@shared/errors/domain.error';
import { logger } from '@shared/observability/logger';
import { env } from '@config/env';

export class MyListService implements IMyListService {
    private readonly MAX_LIST_SIZE: number;

    constructor(
        private readonly myListRepo: IMyListRepository,
        private readonly contentRepo: IContentRepository,
        private readonly cacheService: MyListCacheService,
        private readonly eventBus: EventBusService
    ) {
        this.MAX_LIST_SIZE = env.MAX_LIST_SIZE || 500;
    }

    async addToList(userId: string, contentId: string): Promise<void> {
        logger.info('Adding item to list', { userId, contentId });

        // Validate content exists
        const contentDetails = await this.contentRepo.findById(contentId);
        if (!contentDetails) {
            logger.warn('Content not found', { contentId });
            throw new ItemNotFoundError(contentId);
        }

        // Get or create user's list entity
        let myList = await this.myListRepo.findByUserId(userId);
        if (!myList) {
            myList = MyListEntity.create(userId, this.MAX_LIST_SIZE);
        }

        // Use domain entity to add item (business rules enforced in entity)
        const addedAt = new Date();
        const newItem = MyListItemVO.create(contentId, addedAt);

        try {
            myList.addItem(newItem);
        } catch (error: any) {
            // Map domain errors to application errors
            if (error.message.includes('already exists')) {
                throw new DuplicateItemError(contentId);
            }
            if (error.message.includes('maximum size')) {
                throw new MaxListSizeExceededError(this.MAX_LIST_SIZE);
            }
            throw error;
        }

        // Save updated entity
        await this.myListRepo.save(myList);

        // Eager cache update - add immediately (no wait for worker)
        const basicInfo = await this.contentRepo.findBasicInfoByIds([contentId]);
        if (basicInfo.length > 0) {
            const content = basicInfo[0];
            await this.cacheService.addToCache(userId, {
                id: content.id,
                title: content.title,
                genres: content.genres,
                thumbnailUrl: content.thumbnailUrl,
                type: content.type,
                addedAt,
            });
        }

        // Publish event for worker (background processing)
        const event: ItemAddedEvent = {
            type: 'ItemAdded',
            userId,
            contentId,
            addedAt,
        };
        await this.eventBus.publish(event);

        logger.info('Item added successfully', { userId, contentId });
    }

    async removeFromList(userId: string, contentId: string): Promise<void> {
        logger.info('Removing item from list', { userId, contentId });

        // Get user's list entity
        const myList = await this.myListRepo.findByUserId(userId);
        if (!myList) {
            throw new ItemNotFoundError(contentId);
        }

        // Use domain entity to remove item (validation in entity)
        try {
            myList.removeItem(contentId);
        } catch (error: any) {
            if (error.message.includes('not found')) {
                throw new ItemNotFoundError(contentId);
            }
            throw error;
        }

        // Save updated entity
        await this.myListRepo.save(myList);

        // Eager cache removal - remove immediately
        await this.cacheService.removeFromCache(userId, contentId);

        // Publish event for worker (background processing)
        const event: ItemRemovedEvent = {
            type: 'ItemRemoved',
            userId,
            contentId,
            removedAt: new Date(),
        };
        await this.eventBus.publish(event);

        logger.info('Item removed successfully', { userId, contentId });
    }

    async getMyList(
        userId: string,
        page: number,
        limit: number
    ): Promise<PaginatedListResponseDto> {
        const startTime = Date.now();
        logger.info('Fetching list', { userId, page, limit });

        // Try cache first (optimized ZSET)
        const cachedItems = await this.cacheService.getList(userId, page, limit);
        if (cachedItems && cachedItems.items.length > 0) {
            logger.info('Cache hit', { userId, duration: Date.now() - startTime });
            return cachedItems;
        }

        // Cache miss - query database
        logger.info('Cache miss', { userId });

        const myList = await this.myListRepo.findByUserId(userId);

        if (!myList || myList.items.length === 0) {
            return {
                items: [],
                pagination: { page, limit, total: 0, hasMore: false },
            };
        }

        // Sort by addedAt (newest first)
        const sortedItems = [...myList.items].sort(
            (a, b) => b.addedAt.getTime() - a.addedAt.getTime()
        );

        // Fetch content details
        const contentIds = sortedItems.map(item => item.contentId);
        logger.info('Fetching content details', { contentIds, count: contentIds.length });

        const contentDetails = await this.contentRepo.findBasicInfoByIds(contentIds);
        logger.info('Content details fetched', {
            found: contentDetails.length,
            requested: contentIds.length,
            foundIds: contentDetails.map(c => c.id)
        });

        const contentMap = new Map(contentDetails.map(c => [c.id, c]));

        // Build response items
        const itemsWithDetails: ListItemResponseDto[] = [];
        for (const item of sortedItems) {
            const content = contentMap.get(item.contentId);
            if (content) {
                itemsWithDetails.push({
                    id: content.id,
                    title: content.title,
                    genres: content.genres,
                    thumbnailUrl: content.thumbnailUrl,
                    type: content.type,
                    addedAt: item.addedAt,
                });
            } else {
                logger.warn('Content not found for item', { contentId: item.contentId });
            }
        }

        // Warm cache
        await this.cacheService.warmCache(userId, itemsWithDetails);

        // Paginate
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedItems = itemsWithDetails.slice(start, end);

        logger.info('List fetched', {
            userId,
            duration: Date.now() - startTime,
            total: itemsWithDetails.length,
        });

        return {
            items: paginatedItems,
            pagination: {
                page,
                limit,
                total: itemsWithDetails.length,
                hasMore: end < itemsWithDetails.length,
            },
        };
    }
}
