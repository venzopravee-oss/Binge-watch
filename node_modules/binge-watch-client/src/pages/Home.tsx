import { Link } from 'react-router-dom'
import { Film, Star, List } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'

export default function Home() {
  const { user } = useAuthStore()

  return (
    <div className="text-center py-16">
      <div className="flex justify-center mb-6">
        <Film size={64} className="text-blue-600" />
      </div>
      <h1 className="text-4xl font-bold mb-4">Welcome to BingeWatch</h1>
      <p className="text-xl text-gray-600 mb-8">
        Track your movies, rate your favorites, and never forget what to watch next.
      </p>

      <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
        <div className="bg-white p-6 rounded-lg shadow">
          <List className="mx-auto mb-4 text-blue-600" size={32} />
          <h3 className="font-semibold mb-2">Track Movies</h3>
          <p className="text-gray-600">Keep a list of movies you want to watch and have watched.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <Star className="mx-auto mb-4 text-blue-600" size={32} />
          <h3 className="font-semibold mb-2">Rate & Review</h3>
          <p className="text-gray-600">Rate movies and add notes to remember your thoughts.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <Film className="mx-auto mb-4 text-blue-600" size={32} />
          <h3 className="font-semibold mb-2">Discover</h3>
          <p className="text-gray-600">Organize by genre and find your next favorite film.</p>
        </div>
      </div>

      {!user && (
        <div className="flex justify-center gap-4">
          <Link
            to="/register"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="bg-gray-200 text-gray-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300"
          >
            Sign In
          </Link>
        </div>
      )}
    </div>
  )
}
