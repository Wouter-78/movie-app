// pages/index.tsx
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import Link from 'next/link';
import MovieCard from '@/components/MovieCard';
import { fetchMovieById } from '@/lib/omdbClient';
import { Movie } from '@/types/movie';

const FEATURED_IDS = ['tt3682448', 'tt0050212'];
type HomeProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function Home({ movies }: HomeProps) {
  return (
    <section>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Featured movies</h1>
        </div>
      </div>

      {movies.length === 0 ? (
        <p className="rounded border border-amber-200 bg-amber-50 p-4 text-amber-900">
          We could not load the featured movies. Please try again later.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} variant="featured" />
          ))}
        </div>
      )}
    </section>
  );
}

export const getStaticProps: GetStaticProps<{
  movies: Movie[];
}> = async () => {
  try {
    const movies = await Promise.all(
      FEATURED_IDS.map(async (id) => fetchMovieById(id, 'full'))
    );

    return {
      props: { movies },
      revalidate: 60 * 60 * 24, // Refresh featured movies daily
    };
  } catch (error) {
    console.error('Failed to load featured movies', error);
    return {
      props: { movies: [] },
      revalidate: 60 * 5,
    };
  }
};
