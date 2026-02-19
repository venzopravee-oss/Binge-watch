import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import MovieModal from '../components/MovieModal';
import { MovieGridSkeleton } from '../components/MovieCardSkeleton';
import type { OMDbMovie } from '../stores/omdbStore';

export default function Popular() {
  const [movies, setMovies] = useState<OMDbMovie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<OMDbMovie | null>(null);

  useEffect(() => {
    fetchPopular();
  }, []);

  const fetchPopular = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/movies/list/popular');
      setMovies(response.data.data || []);
    } catch (err) {
      setError('Failed to load popular movies');
      console.error('Error fetching popular:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMovieClick = (movie: OMDbMovie) => {
    setSelectedMovie(movie);
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 pb-12 px-4 md:px-12 lg:px-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <TrendingUp className="text-[#e50914]" size={32} />
          <h1 className="text-3xl md:text-4xl font-bold text-white">New & Popular</h1>
        </div>

        {isLoading ? (
          <MovieGridSkeleton count={12} />
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-white/60 text-lg mb-4">{error}</p>
            <button
              onClick={fetchPopular}
              className="px-6 py-2 bg-[#e50914] text-white rounded hover:bg-[#b20710] transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/60 text-lg">No movies found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {movies.map((movie, index) => (
              <motion.div
                key={movie.imdbID}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <MovieCard movie={movie} onClick={handleMovieClick} index={index} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <MovieModal
        movie={selectedMovie}
        isOpen={!!selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />
    </div>
  );
}
