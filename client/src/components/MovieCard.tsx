import { memo, useCallback, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Play, Info, Plus, Check } from 'lucide-react';
import type { OMDbMovie } from '../stores/omdbStore';

interface MovieCardProps {
  movie: OMDbMovie;
  onClick: (movie: OMDbMovie) => void;
  index?: number;
}

function MovieCardComponent({ movie, onClick, index = 0 }: MovieCardProps) {
  const hasPoster = movie.Poster && movie.Poster !== 'N/A';
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  
  // Check if movie is in watchlist
  useEffect(() => {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    setIsInWatchlist(watchlist.some((m: OMDbMovie) => m.imdbID === movie.imdbID));
  }, [movie.imdbID]);
  
  const handleClick = useCallback(() => {
    onClick(movie);
  }, [movie, onClick]);
  
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(movie);
    }
  }, [movie, onClick]);

  const toggleWatchlist = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    
    if (isInWatchlist) {
      const updated = watchlist.filter((m: OMDbMovie) => m.imdbID !== movie.imdbID);
      localStorage.setItem('watchlist', JSON.stringify(updated));
      setIsInWatchlist(false);
    } else {
      watchlist.push(movie);
      localStorage.setItem('watchlist', JSON.stringify(watchlist));
      setIsInWatchlist(true);
    }
  }, [movie, isInWatchlist]);

  const playTrailer = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!movie.Title) return;
    const query = encodeURIComponent(movie.Title + ' trailer');
    window.open(
      `https://www.youtube.com/results?search_query=${query}`,
      '_blank'
    );
  }, [movie.Title]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ scale: 1.08, zIndex: 20 }}
      className="relative flex-shrink-0 w-[160px] md:w-[200px] lg:w-[240px] cursor-pointer group"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${movie.Title}`}
    >
      {/* Card Container with 2:3 Aspect Ratio */}
      <div className="relative aspect-[2/3] rounded-md overflow-hidden bg-[#141414] shadow-lg">
        {/* Poster Image */}
        {hasPoster ? (
          <img
            src={movie.Poster}
            alt={movie.Title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1f1f1f] to-[#141414]">
            <span className="text-white/40 text-sm font-medium">No Image</span>
          </div>
        )}
        
        {/* Hover Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Top Right - Add Button (visible on hover) */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          whileHover={{ scale: 1.1 }}
          className={`absolute top-2 right-2 p-2 rounded-full transition-all duration-300 z-10 ${
            isInWatchlist 
              ? 'bg-[#e50914] text-white opacity-100' 
              : 'bg-black/60 text-white opacity-0 group-hover:opacity-100 hover:bg-black/80'
          }`}
          onClick={toggleWatchlist}
          aria-label={isInWatchlist ? `Remove ${movie.Title} from my list` : `Add ${movie.Title} to my list`}
        >
          {isInWatchlist ? <Check size={16} /> : <Plus size={16} />}
        </motion.button>

        {/* Bottom Content - Shows on Hover */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          {/* Action Buttons - Centered */}
          <div className="flex items-center justify-center gap-2 mb-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-full bg-white text-black hover:bg-white/90 transition-colors"
              onClick={playTrailer}
              aria-label={`Play ${movie.Title} trailer`}
            >
              <Play size={18} fill="currentColor" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onClick(movie);
              }}
              aria-label={`More info about ${movie.Title}`}
            >
              <Info size={18} />
            </motion.button>
          </div>

          {/* Movie Info */}
          <div className="space-y-1">
            <h3 className="text-white text-sm font-semibold line-clamp-1 drop-shadow-md">
              {movie.Title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-white/70">
              <span>{movie.Year}</span>
              {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                <div className="flex items-center gap-0.5 text-[#46d369]">
                  <Star size={10} fill="currentColor" />
                  <span>{movie.imdbRating}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Memoize to prevent unnecessary re-renders
export const MovieCard = memo(MovieCardComponent, (prevProps, nextProps) => {
  return prevProps.movie.imdbID === nextProps.movie.imdbID &&
         prevProps.index === nextProps.index;
});

export default MovieCard;
