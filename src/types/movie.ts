// types/movie.ts
export interface Movie {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  Plot?: string;
  Genre?: string;
  Director?: string;
  Writer?: string;
  Actors?: string;
  Awards?: string;
  Rated?: string;
  Released?: string;
  Type?: string;
  Response?: 'True' | 'False';
}
