import { Movie } from '@/types/movie';

export type PlotType = 'short' | 'full';

export interface OmdbSearchHit {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  Type?: string;
}

export interface OmdbSearchResponse {
  Response: 'True' | 'False';
  Search?: OmdbSearchHit[];
  totalResults?: string;
  Error?: string;
}

const BASE_URL = 'https://www.omdbapi.com/';

function getApiKey(): string {
  const key = process.env.OMDB_API_KEY;
  if (!key) {
    throw new Error('OMDB_API_KEY is missing. Add it to your environment.');
  }
  return key;
}

function normalizePlot(plot?: string | string[]): PlotType {
  return plot === 'full' ? 'full' : 'short';
}

async function requestOmdb<T>(params: Record<string, string>): Promise<T> {
  const searchParams = new URLSearchParams({
    apikey: getApiKey(),
    ...params,
  });

  const response = await fetch(`${BASE_URL}?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error(`OMDb request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchMovieById(
  imdbID: string,
  plot?: string | string[]
): Promise<Movie> {
  if (!imdbID) {
    throw new Error('An imdbID is required to fetch movie details.');
  }

  return requestOmdb<Movie>({
    i: imdbID,
    plot: normalizePlot(plot),
  });
}

export async function searchOmdbByTitle(
  title: string,
  page: number = 1
): Promise<OmdbSearchResponse> {
  if (!title.trim()) {
    throw new Error('A title is required to perform a search.');
  }

  const safePage = Number.isFinite(page) && page > 0 ? page : 1;

  return requestOmdb<OmdbSearchResponse>({
    s: title.trim(),
    page: safePage.toString(),
    plot: 'short',
  });
}

export { normalizePlot };

