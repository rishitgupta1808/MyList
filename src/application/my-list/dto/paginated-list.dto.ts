import { z } from 'zod';
import { ListItemResponseDto } from './list-item-response.dto';

export const paginationSchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
});

export type PaginationDto = z.infer<typeof paginationSchema>;

export interface PaginatedListResponseDto {
  items: ListItemResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}


