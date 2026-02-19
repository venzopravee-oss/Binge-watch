import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import MovieModal from '../components/MovieModal';
import { MovieGridSkeleton } from '../components/MovieCardSkeleton';
import type { OMDbMovie } from '../stores/omdbStore';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [movies, setMovies] = useState<OMDbMovie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<OMDbMovie | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const searchMovies = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setMovies([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await api.get(`/movies/search?q=${encodeURIComponent(searchQuery)}`);
      const results = response.data.data?.Search || [];
      setMovies(results);
    } catch (err) {
      setError('Failed to search movies');
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        searchMovies(query);
        setSearchParams({ q: query });
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [query, searchMovies, setSearchParams]);

  // Initial search from URL
  useEffect(() => {
    if (initialQuery) {
      searchMovies(initialQuery);
    }
  }, [initialQuery, searchMovies]);

  const handleMovieClick = (movie: OMDbMovie) => {
    setSelectedMovie(movie);
  };

  const clearSearch = () => {
    setQuery('');
    setMovies([]);
    setHasSearched(false);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 pb-12 px-4 md:px-12 lg:px-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 mb-8">
          <Search className="text-[#e50914]" size={32} />
          <h1 className="text-3xl md:text-4xl font-bold text-white">Search</h1>
        </div>

        {/* Search Input */}
        <div className="max-w-2xl mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={20} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for movies, TV shows..."
              className="w-full bg-white/10 border border-white/20 rounded-lg py-4 pl-12 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-[#e50914] transition-colors"
            />
            {query && (
              <button
                onClick={clearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X size={20} className="text-white/50" />
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <MovieGridSkeleton count={12} />
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-white/60 text-lg mb-4">{error}</p>
            <button
              onClick={() => searchMovies(query)}
              className="px-6 py-2 bg-[#e50914] text-white rounded hover:bg-[#b20710] transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : hasSearched && movies.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/60 text-lg">No results found for &quot;{query}&quot;</p>
          </div>
        ) : hasSearched ? (
          <div>
            <p className="text-white/60 mb-4">
              Found {movies.length} results for &quot;{query}&quot;
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
              {movies.map((movie, index) => (
                <motion.div
                  key={movie.imdbID}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <MovieCard movie={movie} onClick={handleMovieClick} index={index} />
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <Search className="mx-auto text-white/20 mb-4" size={64} />
            <p className="text-white/60 text-lg">Start typing to search for movies and shows</p>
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
