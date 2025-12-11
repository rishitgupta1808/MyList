import { 
  IContentRepository, 
  Content, 
  ContentBasicInfo 
} from '@domain/content/repositories/content.repository.interface';
import { MovieModel } from '../schemas/movie.schema';
import { TVShowModel } from '../schemas/tv-show.schema';
import { Movie } from '@domain/content/entities/movie.entity';
import { TVShow } from '@domain/content/entities/tv-show.entity';

export class ContentRepository implements IContentRepository {
  async findById(contentId: string): Promise<Content | null> {
    const movie = await MovieModel.findById(contentId).lean();
    if (movie) {
      return movie as unknown as Movie;
    }

    const tvShow = await TVShowModel.findById(contentId).lean();
    if (tvShow) {
      return tvShow as unknown as TVShow;
    }

    return null;
  }

  async findByIds(contentIds: string[]): Promise<Content[]> {
    const [movies, tvShows] = await Promise.all([
      MovieModel.find({ _id: { $in: contentIds } }).lean(),
      TVShowModel.find({ _id: { $in: contentIds } }).lean(),
    ]);

    return [
      ...(movies as unknown as Movie[]),
      ...(tvShows as unknown as TVShow[]),
    ];
  }

  async findBasicInfoByIds(contentIds: string[]): Promise<ContentBasicInfo[]> {
    const [movies, tvShows] = await Promise.all([
      MovieModel.find(
        { _id: { $in: contentIds } },
        { _id: 1, title: 1, genres: 1, thumbnailUrl: 1 }
      ).lean(),
      TVShowModel.find(
        { _id: { $in: contentIds } },
        { _id: 1, title: 1, genres: 1, thumbnailUrl: 1 }
      ).lean(),
    ]);

    const movieInfos: ContentBasicInfo[] = movies.map(m => ({
      id: m._id,
      title: m.title,
      genres: m.genres,
      thumbnailUrl: m.thumbnailUrl,
      type: 'movie' as const,
    }));

    const tvShowInfos: ContentBasicInfo[] = tvShows.map(tv => ({
      id: tv._id,
      title: tv.title,
      genres: tv.genres,
      thumbnailUrl: tv.thumbnailUrl,
      type: 'tvshow' as const,
    }));

    return [...movieInfos, ...tvShowInfos];
  }
}

