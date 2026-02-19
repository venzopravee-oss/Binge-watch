import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Plus, ThumbsUp, Star, Calendar, Clock, User, Film } from 'lucide-react';
import type { OMDbMovie } from '../stores/omdbStore';

interface MovieModalProps {
  movie: OMDbMovie | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function MovieModal({ movie, isOpen, onClose }: MovieModalProps) {
  if (!movie) return null;

  const hasPoster = movie.Poster && movie.Poster !== 'N/A';

  const playTrailer = () => {
    if (!movie.Title) return;
    const query = encodeURIComponent(movie.Title + ' trailer');
    window.open(
      `https://www.youtube.com/results?search_query=${query}`,
      '_blank'
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-[#181818] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto pointer-events-auto shadow-2xl">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
              >
                <X size={24} className="text-white" />
              </button>

              {/* Hero Image */}
              <div className="relative h-[400px]">
                {hasPoster ? (
                  <img
                    src={movie.Poster}
                    alt={movie.Title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                    <Film size={64} className="text-gray-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-transparent" />
              </div>

              {/* Content */}
              <div className="p-8 -mt-20 relative">
                {/* Title */}
                <h2 className="text-4xl font-bold text-white mb-4">{movie.Title}</h2>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-6">
                  <span className="text-green-400 font-semibold">{movie.Year}</span>
                  {movie.Rated && movie.Rated !== 'N/A' && (
                    <span className="border border-gray-600 px-2 py-0.5 rounded">{movie.Rated}</span>
                  )}
                  {movie.Runtime && movie.Runtime !== 'N/A' && (
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {movie.Runtime}
                    </span>
                  )}
                  {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                    <div className="flex items-center gap-1 text-yellow-400">
                      <Star size={16} fill="currentColor" />
                      <span className="font-semibold">{movie.imdbRating}</span>
                      <span className="text-gray-500">IMDb</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mb-6">
                  <button 
                    onClick={playTrailer}
                    className="bg-white text-black px-8 py-3 rounded flex items-center gap-2 font-semibold hover:bg-gray-200 transition-colors"
                  >
                    <Play size={20} fill="currentColor" />
                    Play
                  </button>
                  <button className="bg-gray-600/80 text-white p-3 rounded hover:bg-gray-500 transition-colors">
                    <Plus size={20} />
                  </button>
                  <button className="bg-gray-600/80 text-white p-3 rounded hover:bg-gray-500 transition-colors">
                    <ThumbsUp size={20} />
                  </button>
                </div>

                {/* Plot */}
                <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                  {movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'No plot available.'}
                </p>

                {/* Details Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    {movie.Director && movie.Director !== 'N/A' && (
                      <div className="flex items-start gap-2">
                        <User size={16} className="text-gray-500 mt-1" />
                        <div>
                          <span className="text-gray-500 text-sm">Director:</span>
                          <p className="text-white">{movie.Director}</p>
                        </div>
                      </div>
                    )}
                    {movie.Actors && movie.Actors !== 'N/A' && (
                      <div className="flex items-start gap-2">
                        <User size={16} className="text-gray-500 mt-1" />
                        <div>
                          <span className="text-gray-500 text-sm">Cast:</span>
                          <p className="text-white">{movie.Actors}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    {movie.Genre && movie.Genre !== 'N/A' && (
                      <div className="flex items-start gap-2">
                        <Film size={16} className="text-gray-500 mt-1" />
                        <div>
                          <span className="text-gray-500 text-sm">Genres:</span>
                          <p className="text-white">{movie.Genre}</p>
                        </div>
                      </div>
                    )}
                    {movie.Released && movie.Released !== 'N/A' && (
                      <div className="flex items-start gap-2">
                        <Calendar size={16} className="text-gray-500 mt-1" />
                        <div>
                          <span className="text-gray-500 text-sm">Released:</span>
                          <p className="text-white">{movie.Released}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* IMDb Link */}
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <a
                    href={`https://www.imdb.com/title/${movie.imdbID}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    View on IMDb →
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
