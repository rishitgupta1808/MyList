import { Genre } from '../value-objects/genre.vo';

export interface Episode {
  episodeNumber: number;
  seasonNumber: number;
  releaseDate: Date;
  director: string;
  actors: string[];
}

export interface TVShow {
  id: string;
  title: string;
  description: string;
  genres: Genre[];
  episodes: Episode[];
  thumbnailUrl?: string;
}

export class TVShowEntity implements TVShow {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly genres: Genre[],
    public readonly episodes: Episode[],
    public readonly thumbnailUrl?: string
  ) {}

  static create(props: TVShow): TVShowEntity {
    return new TVShowEntity(
      props.id,
      props.title,
      props.description,
      props.genres,
      props.episodes,
      props.thumbnailUrl
    );
  }

  toJSON(): TVShow {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      genres: this.genres,
      episodes: this.episodes,
      thumbnailUrl: this.thumbnailUrl,
    };
  }
}


