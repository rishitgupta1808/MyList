import { Genre } from '@domain/content/value-objects/genre.vo';

export interface UserPreferences {
  favoriteGenres: Genre[];
  dislikedGenres: Genre[];
}

export interface WatchHistoryEntry {
  contentId: string;
  watchedOn: Date;
  rating?: number;
}

export interface User {
  id: string;
  username: string;
  preferences: UserPreferences;
  watchHistory: WatchHistoryEntry[];
}

export class UserEntity implements User {
  constructor(
    public readonly id: string,
    public readonly username: string,
    public readonly preferences: UserPreferences,
    public readonly watchHistory: WatchHistoryEntry[]
  ) {}

  static create(props: User): UserEntity {
    return new UserEntity(
      props.id,
      props.username,
      props.preferences,
      props.watchHistory
    );
  }

  toJSON(): User {
    return {
      id: this.id,
      username: this.username,
      preferences: this.preferences,
      watchHistory: this.watchHistory,
    };
  }
}


