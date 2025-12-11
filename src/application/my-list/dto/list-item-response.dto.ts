export interface ListItemResponseDto {
  id: string;
  title: string;
  genres: string[];
  thumbnailUrl?: string;
  type: 'movie' | 'tvshow';
  addedAt: Date;
}


