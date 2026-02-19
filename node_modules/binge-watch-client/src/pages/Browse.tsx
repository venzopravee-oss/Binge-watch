import { useEffect } from 'react';
import { useOMDbStore } from '../stores/omdbStore';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import MovieModal from '../components/MovieModal';
import { ScrollProgress, ScrollToTop } from '../components/ScrollIndicators';
import toast from 'react-hot-toast';

export default function Browse() {
  const {
    trending,
    topRated,
    popular,
    featuredMovie,
    selectedMovie,
    isLoading,
    fetchTrending,
    fetchTopRated,
    fetchPopular,
    getMovieDetails,
    setSelectedMovie
  } = useOMDbStore();

  useEffect(() => {
    fetchTrending();
    fetchTopRated();
    fetchPopular();
  }, [fetchTrending, fetchTopRated, fetchPopular]);

  const handleMovieClick = async (movie: { imdbID: string }) => {
    await getMovieDetails(movie.imdbID);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <ScrollProgress />

      {/* Hero Banner */}
      <HeroBanner
        movie={featuredMovie}
        onPlay={() => toast.success('Coming soon!')}
        onMoreInfo={() => featuredMovie && handleMovieClick(featuredMovie)}
      />

      {/* Movie Rows */}
      <div className="relative z-10 -mt-32 pb-20 space-y-2">
        {isLoading && trending.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            <MovieRow
              title="Trending Now"
              movies={trending}
              onMovieClick={handleMovieClick}
            />
            
            <MovieRow
              title="Top Rated"
              movies={topRated}
              onMovieClick={handleMovieClick}
            />
            
            <MovieRow
              title="Popular on BingeWatch"
              movies={popular}
              onMovieClick={handleMovieClick}
            />
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-[#141414] py-12 px-4 md:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm text-gray-400">
            <div className="space-y-3">
              <p className="hover:underline cursor-pointer">Audio Description</p>
              <p className="hover:underline cursor-pointer">Investor Relations</p>
              <p className="hover:underline cursor-pointer">Legal Notices</p>
            </div>
            <div className="space-y-3">
              <p className="hover:underline cursor-pointer">Help Center</p>
              <p className="hover:underline cursor-pointer">Jobs</p>
              <p className="hover:underline cursor-pointer">Cookie Preferences</p>
            </div>
            <div className="space-y-3">
              <p className="hover:underline cursor-pointer">Gift Cards</p>
              <p className="hover:underline cursor-pointer">Terms of Use</p>
              <p className="hover:underline cursor-pointer">Corporate Information</p>
            </div>
            <div className="space-y-3">
              <p className="hover:underline cursor-pointer">Media Center</p>
              <p className="hover:underline cursor-pointer">Privacy</p>
              <p className="hover:underline cursor-pointer">Contact Us</p>
            </div>
          </div>
          <p className="text-gray-500 text-sm mt-8">© 2024 BingeWatch, Inc.</p>
        </div>
      </footer>

      {/* Movie Modal */}
      <MovieModal
        movie={selectedMovie}
        isOpen={!!selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />
      <ScrollToTop />
    </div>
  );
}
