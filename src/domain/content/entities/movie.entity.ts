import { Genre } from '../value-objects/genre.vo';

export interface Movie {
  id: string;
  title: string;
  description: string;
  genres: Genre[];
  releaseDate: Date;
  director: string;
  actors: string[];
  thumbnailUrl?: string;
}

export class MovieEntity implements Movie {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly genres: Genre[],
    public readonly releaseDate: Date,
    public readonly director: string,
    public readonly actors: string[],
    public readonly thumbnailUrl?: string
  ) {}

  static create(props: Movie): MovieEntity {
    return new MovieEntity(
      props.id,
      props.title,
      props.description,
      props.genres,
      props.releaseDate,
      props.director,
      props.actors,
      props.thumbnailUrl
    );
  }

  toJSON(): Movie {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      genres: this.genres,
      releaseDate: this.releaseDate,
      director: this.director,
      actors: this.actors,
      thumbnailUrl: this.thumbnailUrl,
    };
  }
}


