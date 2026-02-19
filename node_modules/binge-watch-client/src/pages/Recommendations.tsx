import { useEffect, useState } from 'react'
import { Sparkles, Film, TrendingUp, List } from 'lucide-react'
import api from '../services/api'

interface Recommendation {
  title: string;
  genre: string | null;
  rating: number | null;
  score: number;
}

interface PriorityMovie {
  id: string;
  title: string;
  genre: string | null;
  priority: number;
}

export default function Recommendations() {
  const [loading, setLoading] = useState(true)
  const [recommendations, setRecommendations] = useState<{
    basedOnHistory: Recommendation[];
    fromYourList: PriorityMovie[];
    topGenres: string[];
  } | null>(null)

  useEffect(() => {
    fetchRecommendations()
  }, [])

  const fetchRecommendations = async () => {
    try {
      const response = await api.get('/recommendations')
      setRecommendations(response.data.data)
    } catch (error) {
      console.error('Failed to fetch recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-2 text-gray-600">Analyzing your preferences...</p>
      </div>
    )
  }

  if (!recommendations) {
    return (
      <div className="text-center py-8 text-gray-500">
        Failed to load recommendations. Please try again.
      </div>
    )
  }

  const { basedOnHistory, fromYourList, topGenres } = recommendations

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-yellow-500" size={28} />
        <h1 className="text-2xl font-bold">Recommendations For You</h1>
      </div>

      {/* Top Genres */}
      {topGenres.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={20} className="text-blue-600" />
            <h2 className="font-semibold">Your Top Genres</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {topGenres.map((genre) => (
              <span
                key={genre}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm capitalize"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* From Your Watchlist */}
      {fromYourList.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex items-center gap-2 mb-4">
            <List size={20} className="text-green-600" />
            <h2 className="font-semibold">Prioritized From Your List</h2>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            These unwatched movies from your list match your preferred genres
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {fromYourList.map((movie) => (
              <div
                key={movie.id}
                className="border rounded-lg p-3 hover:bg-gray-50 transition-colors"
              >
                <h3 className="font-medium">{movie.title}</h3>
                {movie.genre && (
                  <span className="text-sm text-gray-500">{movie.genre}</span>
                )}
                <div className="mt-2">
                  <div className="flex items-center gap-1">
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-green-500 h-1.5 rounded-full"
                        style={{ width: `${Math.min(100, movie.priority * 10)}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{movie.priority} match</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations Based on History */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center gap-2 mb-4">
          <Film size={20} className="text-purple-600" />
          <h2 className="font-semibold">Recommended For You</h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Movies enjoyed by users with similar taste
        </p>

        {basedOnHistory.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            Watch more movies to get personalized recommendations!
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {basedOnHistory.map((movie, index) => (
              <div
                key={index}
                className="border rounded-lg p-3 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-medium">{movie.title}</h3>
                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                    {Math.round(movie.score)}% match
                  </span>
                </div>
                {movie.genre && (
                  <p className="text-sm text-gray-500 mt-1">{movie.genre}</p>
                )}
                {movie.rating && (
                  <div className="flex items-center gap-1 mt-2">
                    <div className="flex text-yellow-400">
                      {'★'.repeat(Math.round(movie.rating / 2))}
                      {'☆'.repeat(5 - Math.round(movie.rating / 2))}
                    </div>
                    <span className="text-sm text-gray-600">{movie.rating}/10</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {basedOnHistory.length === 0 && fromYourList.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Sparkles size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-600">No Recommendations Yet</h3>
          <p className="text-gray-500 mt-2">
            Start adding and watching movies to get personalized recommendations
          </p>
        </div>
      )}
    </div>
  )
}
