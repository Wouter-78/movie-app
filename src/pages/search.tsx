// pages/search.tsx
import { FormEvent, SVGProps, useMemo, useState, useEffect, useCallback } from 'react';
import MovieCard from '@/components/MovieCard';
import { Movie } from '@/types/movie';
import { OmdbSearchResponse } from '@/lib/omdbClient';
import { PlotMode } from '@/types/plot';

const plotOptions = [
  { label: 'Short plot', value: 'short' },
  { label: 'Full plot', value: 'full' },
];

const MagnifierIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export default function SearchPage() {
  const [q, setQ] = useState<string>('');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [plotMode, setPlotMode] = useState<PlotMode>('short');
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string>('');
  const [lastIds, setLastIds] = useState<string[]>([]);

  const searchDisabled = useMemo(
    () => loading || q.trim().length < 2,
    [loading, q]
  );

  // Stable doSearch function
  const doSearch = useCallback(
    async (e?: FormEvent<HTMLFormElement>) => {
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
          const ids = topResults.map((hit) => hit.imdbID);
          setLastIds(ids);

          const details: Movie[] = await Promise.all(
            ids.map((id) =>
              fetch(`/api/omdb?i=${id}&plot=${plotMode}`).then(
                (r) => r.json() as Promise<Movie>
              )
            )
          );
          setResults(details);
        } else {
          setResults([]);
          if (sRes.Error) setError(sRes.Error);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong while searching.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [q, plotMode, searchDisabled]
  );

  // Refetch details when plotMode changes
  useEffect(() => {
    async function refetchDetails() {
      if (!lastIds.length || !lastQuery) return;
      setLoading(true);
      try {
        const details: Movie[] = await Promise.all(
          lastIds.map((id) =>
            fetch(`/api/omdb?i=${id}&plot=${plotMode}`).then(
              (r) => r.json() as Promise<Movie>
            )
          )
        );
        setResults(details);
      } finally {
        setLoading(false);
      }
    }
    refetchDetails();
  }, [plotMode, lastIds, lastQuery]);

  return (
    <section>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">Search movies</h1>
      </div>
      <form onSubmit={doSearch} className="flex flex-col gap-4 mb-8 md:flex-row md:items-end">
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex w-full max-w-2xl items-center">
            <div className="flex-1 flex items-center gap-2">
              <input
                id="search-query"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by title"
                minLength={2}
                className="input grow focus:outline-none border-r-0 rounded-tr-none rounded-br-none"
              />
            </div>
            <button
              type="submit"
              className="btn btn-secondary btn-square border-l-0 rounded-tl-none rounded-bl-none"
              disabled={searchDisabled}
              aria-busy={loading}
            >
              <MagnifierIcon className="size-5" />
            </button>
          </div>
          <fieldset className="flex flex-col gap-2">
            <div className="flex gap-4">
              {plotOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    className="radio radio-secondary"
                    name="plot-mode"
                    value={opt.value}
                    checked={plotMode === opt.value}
                    onChange={() => setPlotMode(opt.value as PlotMode)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </form>

      {loading && <p className="loading loading-spinner text-secondary"></p>}
      {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
      {!loading && !error && lastQuery && results.length === 0 && (
        <p className="mb-4 text-sm text-amber-900">
          No results for &quot;{lastQuery}&quot;.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {results.map((m) => (
          <MovieCard key={m.imdbID} movie={m} plotMode={plotMode} />
        ))}
      </div>
    </section>
  );
}
