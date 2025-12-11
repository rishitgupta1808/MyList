import { Movie } from '../entities/movie.entity';
import { TVShow } from '../entities/tv-show.entity';

export type Content = Movie | TVShow;
export type ContentType = 'movie' | 'tvshow';

export interface ContentBasicInfo {
  id: string;
  title: string;
  genres: string[];
  thumbnailUrl?: string;
  type: ContentType;
}

export interface IContentRepository {
  findById(contentId: string): Promise<Content | null>;
  findByIds(contentIds: string[]): Promise<Content[]>;
  findBasicInfoByIds(contentIds: string[]): Promise<ContentBasicInfo[]>;
}


