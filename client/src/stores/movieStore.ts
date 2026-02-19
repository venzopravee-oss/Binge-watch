import { create } from 'zustand'
import api from '../services/api'

interface Movie {
  id: string
  title: string
  description: string | null
  genre: string | null
  rating: number | null
  watched: boolean
  watchDate: string | null
  totalEpisodes: number | null
  currentEpisode: number
  createdAt: string
}

interface MovieInput {
  title: string
  description?: string
  genre?: string
  rating?: number
  watched?: boolean
  watchDate?: string
  totalEpisodes?: number
  currentEpisode?: number
}

interface MovieState {
  movies: Movie[]
  isLoading: boolean
  error: string | null
  fetchMovies: (params?: { watched?: boolean; search?: string }) => Promise<void>
  createMovie: (data: MovieInput) => Promise<void>
  updateMovie: (id: string, data: MovieInput) => Promise<void>
  deleteMovie: (id: string) => Promise<void>
}

export const useMovieStore = create<MovieState>((set, get) => ({
  movies: [],
  isLoading: false,
  error: null,

  fetchMovies: async (params) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get('/movies', { params })
      set({ movies: response.data.data, isLoading: false })
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch movies', isLoading: false })
    }
  },

  createMovie: async (data) => {
    set({ isLoading: true })
    try {
      const response = await api.post('/movies', data)
      set((state) => ({
        movies: [response.data.data, ...state.movies],
        isLoading: false
      }))
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to create movie', isLoading: false })
      throw error
    }
  },

  updateMovie: async (id, data) => {
    set({ isLoading: true })
    try {
      const response = await api.put(`/movies/${id}`, data)
      set((state) => ({
        movies: state.movies.map((m) => (m.id === id ? response.data.data : m)),
        isLoading: false
      }))
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to update movie', isLoading: false })
      throw error
    }
  },

  deleteMovie: async (id) => {
    set({ isLoading: true })
    try {
      await api.delete(`/movies/${id}`)
      set((state) => ({
        movies: state.movies.filter((m) => m.id !== id),
        isLoading: false
      }))
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to delete movie', isLoading: false })
      throw error
    }
  }
}))
