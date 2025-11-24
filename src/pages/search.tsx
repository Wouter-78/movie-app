// pages/search.tsx
import { FormEvent, useMemo, useState } from 'react';
import MovieCard from '@/components/MovieCard';
import { Movie } from '@/types/movie';
import { OmdbSearchResponse } from '@/lib/omdbClient';

const plotOptions = [
  { label: 'Short plot', value: 'short' },
  { label: 'Full plot', value: 'full' },
];

type PlotMode = (typeof plotOptions)[number]['value'];

export default function SearchPage() {
  const [q, setQ] = useState<string>('');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [plotMode, setPlotMode] = useState<PlotMode>('short');
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string>('');

  const searchDisabled = useMemo(
    () => loading || q.trim().length < 2,
    [loading, q]
  );

  async function doSearch(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    if (searchDisabled) return;

    setError(null);
    setLastQuery(q);
    setLoading(true);

    try {
      const sRes: OmdbSearchResponse = await fetch(
        `/api/omdb?s=${encodeURIComponent(q)}`
      ).then((r) => r.json());

      if (sRes.Response === 'True' && sRes.Search?.length) {
        const topResults = sRes.Search.slice(0, 6);
        const details: Movie[] = await Promise.all(
          topResults.map((hit) =>
            fetch(`/api/omdb?i=${hit.imdbID}&plot=${plotMode}`).then(
              (r) => r.json() as Promise<Movie>
            )
          )
        );
        setResults(details);
      } else {
        setResults([]);
        if (sRes.Error) {
          setError(sRes.Error);
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong while searching.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">Search movies</h1>
      </div>
      <form onSubmit={doSearch} className="flex flex-col gap-4 mb-6 md:flex-row md:items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1" htmlFor="search-query">
            Movie title
          </label>
          <input
            id="search-query"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title"
            minLength={2}
            className="w-full border rounded p-2"
            aria-describedby="search-help"
          />
          <p id="search-help" className="mt-1 text-xs text-gray-500">
            Minimum of 2 characters. Example: &quot;Inception&quot;.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <span className="text-sm font-medium">Plot length</span>
          <div className="flex gap-3">
            {plotOptions.map((opt) => (
              <label key={opt.value} className="flex items-center gap-1 text-sm">
                <input
                  type="radio"
                  name="plot-mode"
                  value={opt.value}
                  checked={plotMode === opt.value}
                  onChange={() => setPlotMode(opt.value)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          className="px-4 py-2 bg-blue-600 text-white rounded md:self-start disabled:bg-blue-300"
          disabled={searchDisabled}
          aria-busy={loading}
        >
          Search
        </button>
      </form>

      {loading && (
        <p className="text-sm text-gray-600" role="status">
          Loading…
        </p>
      )}
      {error && (
        <p className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {!loading && !error && lastQuery && results.length === 0 && (
        <p className="mb-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          No results for &quot;{lastQuery}&quot;. Check your spelling or try another title.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {results.map((m) => (
          <MovieCard key={m.imdbID} movie={m} />
        ))}
      </div>
    </section>
  );
}
