import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Info, Volume2, VolumeX } from 'lucide-react';
import type { OMDbMovie } from '../stores/omdbStore';

interface HeroBannerProps {
  movie: OMDbMovie | null;
  onPlay?: () => void;
  onMoreInfo?: () => void;
}

/**
 * Get poster image URL with fallback
 */
function getPosterUrl(movie: OMDbMovie | null): string {
  if (!movie) return '/fallback-poster.jpg';
  if (movie.Poster && movie.Poster !== 'N/A' && movie.Poster !== '') {
    return movie.Poster;
  }
  console.warn('[HeroBanner] No poster for:', movie.Title || 'Unknown');
  return '/fallback-poster.jpg';
}

export default function HeroBanner({ movie, onPlay, onMoreInfo }: HeroBannerProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [posterSrc, setPosterSrc] = useState<string>(() => getPosterUrl(movie));
  const [bgSrc, setBgSrc] = useState<string>(() => getPosterUrl(movie));

  // Handle poster load failure
  const handlePosterError = useCallback(() => {
    if (posterSrc !== '/fallback-poster.jpg') {
      console.warn('[HeroBanner] Poster failed, switching to fallback');
      setPosterSrc('/fallback-poster.jpg');
    }
  }, [posterSrc]);

  // Handle background load failure
  const handleBgError = useCallback(() => {
    if (bgSrc !== '/fallback-poster.jpg') {
      setBgSrc('/fallback-poster.jpg');
    }
  }, [bgSrc]);

  const title = movie?.Title || 'Featured Movie';
  const year = movie?.Year || '';
  const rating = movie?.imdbRating && movie.imdbRating !== 'N/A'
    ? `${Math.round(parseFloat(movie.imdbRating) * 10)}% Match`
    : 'New';
  const rated = movie?.Rated && movie.Rated !== 'N/A' ? movie.Rated : null;
  const runtime = movie?.Runtime && movie.Runtime !== 'N/A' ? movie.Runtime : null;
  const plot = movie?.Plot && movie.Plot !== 'N/A'
    ? movie.Plot
    : 'Discover this exciting title now streaming on BingeWatch.';

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        height: '85vh',
        minHeight: '500px',
        marginBottom: '60px',
      }}
    >
      {/* BACKGROUND LAYER - Blurred Poster */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: 0,
        }}
      >
        {/* Blurred scaled poster as background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${bgSrc})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
            backgroundRepeat: 'no-repeat',
            filter: 'blur(60px) brightness(0.4) saturate(1.2)',
            transform: 'scale(1.2)',
          }}
        >
          <img
            src={bgSrc}
            alt=""
            className="hidden"
            onError={handleBgError}
          />
        </div>

        {/* Vignette overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                transparent 0%,
                transparent 30%,
                rgba(0,0,0,0.4) 60%,
                rgba(0,0,0,0.9) 100%
              )
            `,
          }}
        />

        {/* Bottom gradient for text readability */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(
                to top,
                rgba(0,0,0,0.98) 0%,
                rgba(0,0,0,0.8) 25%,
                rgba(0,0,0,0.4) 50%,
                rgba(0,0,0,0.2) 75%,
                rgba(0,0,0,0.1) 100%
              )
            `,
          }}
        />

        {/* Left side gradient for text readability */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(
                to right,
                rgba(0,0,0,0.85) 0%,
                rgba(0,0,0,0.5) 40%,
                rgba(0,0,0,0.2) 60%,
                transparent 80%
              )
            `,
          }}
        />
      </div>

      {/* CONTENT LAYER */}
      <div
        className="relative w-full h-full flex items-center"
        style={{
          zIndex: 10,
          paddingTop: '64px',
        }}
      >
        <div
          className="w-full flex items-center justify-between"
          style={{
            padding: '0 5vw',
            gap: '40px',
          }}
        >
          {/* LEFT SIDE - Movie Info */}
          <div style={{ maxWidth: '600px' }}>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
            >
              {/* META INFO */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span
                  className="font-bold text-sm md:text-base"
                  style={{ color: '#46d369' }}
                >
                  {rating}
                </span>
                {year && (
                  <span className="text-white/80 text-sm md:text-base font-medium">
                    {year}
                  </span>
                )}
                {rated && (
                  <span
                    className="px-2 py-0.5 rounded text-xs font-medium border"
                    style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.9)' }}
                  >
                    {rated}
                  </span>
                )}
                {runtime && (
                  <span className="text-white/70 text-sm md:text-base">
                    {runtime}
                  </span>
                )}
              </div>

              {/* TITLE */}
              <h1
                className="font-extrabold text-white mb-5"
                style={{
                  fontSize: 'clamp(2.5rem, 4.5vw, 4.2rem)',
                  fontWeight: 800,
                  lineHeight: 1.1,
                  textShadow: '0 4px 30px rgba(0,0,0,0.9), 0 2px 10px rgba(0,0,0,0.7)',
                  letterSpacing: '-0.02em',
                }}
              >
                {title}
              </h1>

              {/* DESCRIPTION */}
              <p
                className="text-white mb-8 line-clamp-3"
                style={{
                  fontSize: 'clamp(1rem, 1.3vw, 1.2rem)',
                  lineHeight: 1.6,
                  maxWidth: '520px',
                  opacity: 0.9,
                  textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                }}
              >
                {plot}
              </p>

              {/* BUTTONS */}
              <div className="flex items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  onClick={onPlay}
                  className="flex items-center gap-2 rounded font-bold transition-all duration-200"
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    padding: '14px 32px',
                    fontSize: '1.05rem',
                  }}
                >
                  <Play size={24} fill="currentColor" />
                  Play Now
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  onClick={onMoreInfo}
                  className="flex items-center gap-2 rounded font-bold transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    color: '#ffffff',
                    padding: '14px 32px',
                    fontSize: '1.05rem',
                    border: '1px solid rgba(255,255,255,0.25)',
                  }}
                >
                  <Info size={24} />
                  More Info
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* RIGHT SIDE - Large Poster Card */}
          <motion.div
            initial={{ opacity: 0, x: 50, rotateY: -15 }}
            animate={{ opacity: 1, x: 0, rotateY: -8 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.2 }}
            whileHover={{ 
              scale: 1.03, 
              rotateY: -5,
              transition: { duration: 0.3 }
            }}
            className="hidden lg:block"
            style={{
              perspective: '1000px',
            }}
          >
            <div
              style={{
                position: 'relative',
                height: '70vh',
                maxHeight: '600px',
                aspectRatio: '2/3',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: `
                  0 50px 100px -20px rgba(0,0,0,0.6),
                  0 30px 60px -30px rgba(0,0,0,0.5),
                  0 0 0 1px rgba(255,255,255,0.1),
                  0 0 100px rgba(0,0,0,0.4)
                `,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Poster shadow glow */}
              <div
                style={{
                  position: 'absolute',
                  inset: '-20px',
                  background: `linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.3) 100%)`,
                  borderRadius: '20px',
                  filter: 'blur(30px)',
                  zIndex: -1,
                }}
              />

              {/* Poster Image */}
              <img
                src={posterSrc}
                alt={title}
                onError={handlePosterError}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '12px',
                }}
              />

              {/* Poster overlay gradient */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `
                    linear-gradient(
                      to bottom,
                      transparent 60%,
                      rgba(0,0,0,0.3) 100%
                    )
                  `,
                  borderRadius: '12px',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* MUTE BUTTON */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsMuted(!isMuted)}
        className="absolute rounded-full transition-all duration-200"
        style={{
          zIndex: 20,
          bottom: '2rem',
          right: '2rem',
          padding: '12px',
          backgroundColor: 'rgba(0,0,0,0.4)',
          border: '2px solid rgba(255,255,255,0.3)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? (
          <VolumeX size={22} className="text-white" />
        ) : (
          <Volume2 size={22} className="text-white" />
        )}
      </motion.button>
    </div>
  );
}
