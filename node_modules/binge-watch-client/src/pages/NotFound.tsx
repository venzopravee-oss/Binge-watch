import { motion } from 'framer-motion';
import { Film, Home, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full text-center"
      >
        {/* Animated Film Icon */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <Film className="w-12 h-12 text-red-600" />
        </motion.div>

        {/* Error Code */}
        <h1 className="text-8xl font-bold text-gray-700 mb-4">404</h1>
        
        {/* Message */}
        <h2 className="text-2xl font-semibold text-white mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved. 
          Check the URL or try navigating back to our homepage.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            <Home size={18} />
            Go Home
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <p className="text-gray-500 text-sm mb-4">Popular pages:</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/browse" className="text-gray-400 hover:text-white transition-colors">
              Browse Movies
            </Link>
            <Link to="/movies" className="text-gray-400 hover:text-white transition-colors">
              My Movies
            </Link>
            <Link to="/recommendations" className="text-gray-400 hover:text-white transition-colors">
              Recommendations
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
