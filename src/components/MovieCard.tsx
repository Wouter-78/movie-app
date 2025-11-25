// components/MovieCard.tsx
import Image from 'next/image';
import { useState } from 'react';
import { Movie } from '@/types/movie';
import { commaListToArray } from '@/utils/commaListToArray';
import { PlotMode } from '@/types/plot'; // shared type

type MovieCardVariant = 'default' | 'featured';

interface MovieCardProps {
  movie: Movie;
  variant?: MovieCardVariant;
  plotMode?: PlotMode; // 'short' | 'full'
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

export default function MovieCard({
  movie,
  variant = 'default',
  plotMode = 'short',
}: MovieCardProps) {
  const [posterSrc, setPosterSrc] = useState<string>(
    movie.Poster !== 'N/A' ? movie.Poster : '/no-poster.png'
  );
  const [expanded, setExpanded] = useState<boolean>(false);
  const [loadingPlot, setLoadingPlot] = useState<boolean>(false);

  if (movie.Response === 'False') {
    return null;
  }

  const basePlot =
    movie.Plot && movie.Plot.trim().length
      ? movie.Plot
      : 'No plot information available.';

  // Truncate only when plotMode === 'full' and in default variant
  const shouldTruncate =
    plotMode === 'full' && variant === 'default' && basePlot.length > 200;

  const collapsedPlot = shouldTruncate ? `${basePlot.slice(0, 200)}…` : basePlot;

  // If expanded, show full basePlot; otherwise show collapsed
  const displayedPlot =
    variant === 'featured'
      ? basePlot
      : expanded
      ? basePlot
      : collapsedPlot;

  // Only toggle expand/collapse; no extra fetch needed in full mode
  function handleExpand() {
    if (expanded) return;
    setExpanded(true);
  }

  function handleCollapse() {
    setExpanded(false);
  }

  // Show "Read more" only if our collapsedPlot is actually shorter than basePlot
  const canReadMore = plotMode === 'full' && shouldTruncate && !expanded;

  const listFields = [
    { label: 'Genre', value: movie.Genre },
    { label: 'Director', value: movie.Director },
    { label: 'Actors', value: movie.Actors },
    { label: 'Writer', value: movie.Writer },
  ];

  const cardClasses = 'card lg:card-side bg-neutral shadow-xl h-full';

  return (
    <article className={cardClasses}>
      <figure className="w-full lg:w-48 shrink-0">
        <Image
          src={posterSrc}
          alt={`Poster for ${movie.Title}`}
          width={300}
          height={450}
          className="h-64 w-full object-cover lg:h-full"
          sizes="(min-width: 1024px) 256px, (min-width: 640px) 50vw, 100vw"
          priority={variant === 'featured'}
          onError={() => setPosterSrc('/no-poster.png')}
        />
      </figure>

      <div className="card-body space-y-3">
        <h2 className="card-title text-xl font-bold">
          {movie.Title}{' '}
          <span className="text-sm text-gray-500">({movie.Year})</span>
        </h2>

        {variant === 'default' && (
          <>
            <p className="text-sm text-gray-500 grow-0">
              {movie.Type} • {movie.Year} • Rated: {movie.Rated || 'N/A'}
            </p>

            {listFields.map((field) => (
              <InfoList key={field.label} label={field.label} value={field.value} />
            ))}
          </>
        )}

        <div className="mt-2 text-sm">
          <strong>Plot:</strong>
          <p className="mt-1 grow-0">
            {loadingPlot ? (
              <p className="loading loading-spinner text-secondary"></p>
            ) : (
              <>
                {displayedPlot}
                {variant === 'default' && canReadMore && (
                  <button
                    onClick={handleExpand}
                    className="ml-2 text-primary underline text-sm cursor-pointer"
                  >
                    Read more
                  </button>
                )}
                {variant === 'default' && plotMode === 'full' && shouldTruncate && expanded && (
                  <button
                    onClick={handleCollapse}
                    className="ml-2 text-primary underline text-sm cursor-pointer"
                  >
                    Read less
                  </button>
                )}
              </>
            )}
          </p>
        </div>

        <div className="mt-2 text-sm text-gray-500">
          <strong>Awards:</strong> {movie.Awards || 'N/A'}
        </div>
      </div>
    </article>
  );
}
