import { PaginatedListResponseDto } from '@application/my-list/dto/paginated-list.dto';

/**
 * Interface for My List Service
 * Follows Interface Segregation Principle (SOLID-I)
 */
export interface IMyListService {
    /**
     * Add an item to user's list
     * @throws DuplicateItemError if item already exists
     * @throws MaxListSizeExceededError if list has 500 items
     */
    addToList(userId: string, contentId: string): Promise<void>;

    /**
     * Remove an item from user's list
     * @throws ItemNotFoundError if item doesn't exist
     */
    removeFromList(userId: string, contentId: string): Promise<void>;

    /**
     * Get user's list with pagination
     * Returns cached data if available, otherwise fetches from database
     */
    getMyList(userId: string, page: number, limit: number): Promise<PaginatedListResponseDto>;
}
