import type { NextApiRequest, NextApiResponse } from 'next';
import {
  fetchMovieById,
  OmdbSearchResponse,
  searchOmdbByTitle,
} from '@/lib/omdbClient';
import { Movie } from '@/types/movie';

type ApiResponse = Movie | OmdbSearchResponse | { error: string };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { s, i, plot, page } = req.query;

  if (!s && !i) {
    return res.status(400).json({
      error: "You must provide either a search parameter 's' or an imdbID 'i'.",
    });
  }

  try {
    if (typeof i === 'string') {
      const movie = await fetchMovieById(i, plot);
      res.setHeader(
        'Cache-Control',
        'public, s-maxage=3600, stale-while-revalidate=86400'
      );
      return res.status(200).json(movie);
    }

    if (typeof s === 'string') {
      const pageNumber =
        typeof page === 'string' ? parseInt(page, 10) || 1 : 1;

      const results = await searchOmdbByTitle(s, pageNumber);
      // Search responses change frequently; disable caching.
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        ...results,
        // Ensure we always echo the plot preference the client sent.
        Search: results.Search,
        Response: results.Response,
        Error: results.Error,
        totalResults: results.totalResults,
      });
    }

    return res
      .status(400)
      .json({ error: 'Invalid request parameters provided.' });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected server error.';
    return res.status(500).json({ error: message });
  }
}
