import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';
import type { OMDbMovie } from '../stores/omdbStore';

interface MovieRowProps {
  title: string;
  movies: OMDbMovie[];
  onMovieClick: (movie: OMDbMovie) => void;
}

export default function MovieRow({ title, movies, onMovieClick }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (rowRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const scrollAmount = direction === 'left' ? -900 : 900;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 350);
    }
  };

  if (movies.length === 0) return null;

  return (
    <div 
      className="relative py-4 md:py-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Section Title */}
      <div className="px-4 md:px-12 lg:px-16 mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-white hover:text-white/80 transition-colors cursor-pointer inline-flex items-center gap-2 group">
          {title}
          <ChevronRight 
            size={24} 
            className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" 
          />
        </h2>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Left Arrow */}
        <AnimatePresence>
          {isHovered && canScrollLeft && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              onClick={() => scroll('left')}
              className="absolute left-0 md:left-4 top-0 bottom-0 z-30 w-12 md:w-16 bg-black/70 hover:bg-black/90 flex items-center justify-center transition-all"
              aria-label="Scroll left"
            >
              <ChevronLeft className="text-white w-8 h-8" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Right Arrow */}
        <AnimatePresence>
          {isHovered && canScrollRight && (
            <motion.button
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              onClick={() => scroll('right')}
              className="absolute right-0 md:right-4 top-0 bottom-0 z-30 w-12 md:w-16 bg-black/70 hover:bg-black/90 flex items-center justify-center transition-all"
              aria-label="Scroll right"
            >
              <ChevronRight className="text-white w-8 h-8" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Movie Cards Container */}
        <div
          ref={rowRef}
          onScroll={checkScroll}
          className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide px-4 md:px-12 lg:px-16 scroll-smooth pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {movies.map((movie, index) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              onClick={onMovieClick}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
