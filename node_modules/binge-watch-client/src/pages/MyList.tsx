import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Loader2 } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import MovieModal from '../components/MovieModal';
import type { OMDbMovie } from '../stores/omdbStore';

export default function MyList() {
  const [movies, setMovies] = useState<OMDbMovie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<OMDbMovie | null>(null);

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = () => {
    setIsLoading(true);
    try {
      const saved = localStorage.getItem('watchlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        setMovies(parsed);
      }
    } catch (err) {
      console.error('Error loading watchlist:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMovieClick = (movie: OMDbMovie) => {
    setSelectedMovie(movie);
  };

  const handleRemove = (imdbID: string) => {
    const updated = movies.filter(m => m.imdbID !== imdbID);
    setMovies(updated);
    localStorage.setItem('watchlist', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 pb-12 px-4 md:px-12 lg:px-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <Heart className="text-[#e50914]" size={32} />
          <h1 className="text-3xl md:text-4xl font-bold text-white">My List</h1>
          <span className="ml-2 px-3 py-1 bg-white/10 rounded-full text-sm text-white/70">
            {movies.length} titles
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-[#e50914]" size={48} />
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="mx-auto text-white/20 mb-4" size={64} />
            <p className="text-white/60 text-lg mb-2">Your list is empty</p>
            <p className="text-white/40 text-sm">Add movies and shows to watch later</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {movies.map((movie, index) => (
              <motion.div
                key={movie.imdbID}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative group"
              >
                <MovieCard movie={movie} onClick={handleMovieClick} index={index} />
                <button
                  onClick={() => handleRemove(movie.imdbID)}
                  className="absolute top-2 right-2 p-2 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#e50914]"
                >
                  <Heart size={16} className="text-white fill-current" />
                </button>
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
