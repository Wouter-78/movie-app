// components/MovieCard.tsx
import Image from 'next/image';
import { useState } from 'react';
import { Movie } from '@/types/movie';
import { commaListToArray } from '@/utils/commaListToArray';

type MovieCardVariant = 'default' | 'featured';

interface MovieCardProps {
  movie: Movie;
  variant?: MovieCardVariant;
}

interface InfoListProps {
  label: string;
  value?: string;
}

function InfoList({ label, value }: InfoListProps) {
  if (!value) return null;
  const items = commaListToArray(value);
  if (!items.length) return null;

  return (
    <div className="mt-2">
      <strong>{label}:</strong>
      <ul className="list-disc ml-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function MovieCard({ movie, variant = 'default' }: MovieCardProps) {
  const [posterSrc, setPosterSrc] = useState<string>(
    movie.Poster !== 'N/A' ? movie.Poster : '/no-poster.png'
  );
  const [expanded, setExpanded] = useState<boolean>(false);
  const [fullPlot, setFullPlot] = useState<string | null>(null);
  const [loadingPlot, setLoadingPlot] = useState<boolean>(false);

  if (movie.Response === 'False') {
    return null;
  }

  const basePlot =
    movie.Plot && movie.Plot.trim().length
      ? movie.Plot
      : 'No plot information available.';
  const shouldTruncate = variant === 'default' && basePlot.length > 200;
  const collapsedPlot = shouldTruncate ? `${basePlot.slice(0, 200)}…` : basePlot;
  const displayedPlot =
    variant === 'featured'
      ? basePlot
      : expanded && fullPlot
      ? fullPlot
      : expanded
      ? basePlot
      : collapsedPlot;

  async function handleExpand() {
    if (expanded) return;
    setExpanded(true);

    if (fullPlot || !movie.imdbID) return;

    try {
      setLoadingPlot(true);
      const res = await fetch(`/api/omdb?i=${movie.imdbID}&plot=full`);
      const data = await res.json();
      setFullPlot(data.Plot || basePlot);
    } finally {
      setLoadingPlot(false);
    }
  }

  function handleCollapse() {
    setExpanded(false);
  }

  const listFields = [
    { label: 'Genre', value: movie.Genre },
    { label: 'Director', value: movie.Director },
    { label: 'Actors', value: movie.Actors },
    { label: 'Writer', value: movie.Writer },
  ];

  return (
    <article className="border rounded p-4 flex flex-col gap-4 sm:flex-row h-full">
      <div className="mx-auto w-full max-w-xs sm:mx-0 sm:w-auto">
        <Image
          src={posterSrc}
          alt={`Poster for ${movie.Title}`}
          width={300}
          height={300}
          className="h-64 w-full rounded object-cover sm:h-64 sm:w-64"
          sizes="(min-width: 640px) 256px, 100vw"
          priority={variant === 'featured'}
          onError={() => setPosterSrc('/no-poster.png')}
        />
      </div>

      <div className="flex-1 space-y-3">
        <h2 className="text-xl font-bold">
          {movie.Title}{' '}
          <span className="text-sm text-gray-500">({movie.Year})</span>
        </h2>
        {variant === 'default' && (
          <>
            <p className="text-sm text-gray-600">
              {movie.Type} • {movie.Year} • Rated: {movie.Rated || 'N/A'}
            </p>

            {listFields.map((field) => (
              <InfoList key={field.label} label={field.label} value={field.value} />
            ))}
          </>
        )}

        <div className="mt-2 text-sm">
          <strong>Plot:</strong>
          <p className="mt-1">
            {loadingPlot ? (
              <span className="text-gray-500">Loading full plot…</span>
            ) : (
              <>
                {displayedPlot}
                {variant === 'default' && shouldTruncate && !expanded && (
                  <button
                    onClick={handleExpand}
                    className="ml-2 text-blue-600 underline text-sm"
                  >
                    Read more
                  </button>
                )}
                {variant === 'default' && expanded && shouldTruncate && (
                  <button
                    onClick={handleCollapse}
                    className="ml-2 text-blue-600 underline text-sm"
                  >
                    Read less
                  </button>
                )}
              </>
            )}
          </p>
        </div>

        <div className="mt-2 text-sm text-gray-700">
          <strong>Awards:</strong> {movie.Awards || 'N/A'}
        </div>
      </div>
    </article>
  );
}
