export enum Genre {
  ACTION = 'Action',
  COMEDY = 'Comedy',
  DRAMA = 'Drama',
  FANTASY = 'Fantasy',
  HORROR = 'Horror',
  ROMANCE = 'Romance',
  SCIFI = 'SciFi',
}

export type GenreType = keyof typeof Genre;

export function isValidGenre(genre: string): genre is GenreType {
  return Object.keys(Genre).includes(genre);
}

export function validateGenres(genres: string[]): Genre[] {
  return genres.map(g => {
    if (!isValidGenre(g)) {
      throw new Error(`Invalid genre: ${g}`);
    }
    return Genre[g];
  });
}


