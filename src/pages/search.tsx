// pages/search.tsx
import {
  FormEvent,
  SVGProps,
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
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

  // AbortController to cancel any ongoing network calls
  const controllerRef = useRef<AbortController | null>(null);

  // Disable only if query too short
  const searchDisabled = useMemo(() => q.trim().length < 2, [q]);

  // Helper: cancel all ongoing requests
  function cancelOngoing() {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    controllerRef.current = new AbortController();
  }

  // Core: fetch search list + details with cancellation
  const runSearchPipeline = useCallback(
    async (query: string, mode: PlotMode) => {
      cancelOngoing();
      const signal = controllerRef.current!.signal;

      setLoading(true);
      setError(null);

      try {
        // 1) Search list
        const sRes: OmdbSearchResponse = await fetch(
          `/api/omdb?s=${encodeURIComponent(query)}`,
          { signal }
        ).then((r) => r.json());

        if (signal.aborted) return;

        if (sRes.Response !== 'True' || !sRes.Search?.length) {
          setResults([]);
          if (sRes.Error) setError(sRes.Error);
          setLastIds([]);
          return;
        }

        const ids = sRes.Search.slice(0, 5).map((hit) => hit.imdbID);
        setLastIds(ids);

        // 2) Details
        const details: Movie[] = await Promise.all(
          ids.map(async (id) => {
            const m = await fetch(`/api/omdb?i=${id}&plot=${mode}`, { signal }).then(
              (r) => r.json() as Promise<Movie>
            );
            return m;
          })
        );

        if (signal.aborted) return;

        setResults(details);
      } catch (err) {
        if (signal.aborted) return; // ignore aborted requests
        const message =
          err instanceof Error ? err.message : 'Something went wrong while searching.';
        setError(message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    []
  );

  // Submit handler: kick off pipeline, clear UI immediately, set lastQuery first
  const doSearch = useCallback(
    async (e?: FormEvent<HTMLFormElement>) => {
      e?.preventDefault();
      if (searchDisabled) return;

      setLastQuery(q);
      setResults([]);
      setError(null);

      await runSearchPipeline(q, plotMode);
    },
    [q, plotMode, searchDisabled, runSearchPipeline]
  );

  // Plot mode change: only refetch details for current ids (no new search list)
  useEffect(() => {
    async function refetchDetailsForIds() {
      if (!lastIds.length || !lastQuery) return;

      cancelOngoing();
      const signal = controllerRef.current!.signal;

      setLoading(true);
      setError(null);

      try {
        const details: Movie[] = await Promise.all(
          lastIds.map(async (id) => {
            const m = await fetch(`/api/omdb?i=${id}&plot=${plotMode}`, { signal }).then(
              (r) => r.json() as Promise<Movie>
            );
            return m;
          })
        );

        if (signal.aborted) return;

        setResults(details);
      } catch (err) {
        if (signal.aborted) return;
        const message =
          err instanceof Error ? err.message : 'Something went wrong while loading details.';
        setError(message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    refetchDetailsForIds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plotMode]);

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
