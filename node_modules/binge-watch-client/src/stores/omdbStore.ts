import { create } from 'zustand';
import api from '../services/api';

export interface OMDbMovie {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  backdrop?: string;
  Type: string;
  imdbRating?: string;
  Plot?: string;
  Genre?: string;
  Director?: string;
  Actors?: string;
  Runtime?: string;
  Released?: string;
  Rated?: string;
}

interface MovieState {
  trending: OMDbMovie[];
  topRated: OMDbMovie[];
  popular: OMDbMovie[];
  searchResults: OMDbMovie[];
  selectedMovie: OMDbMovie | null;
  isLoading: boolean;
  searchLoading: boolean;
  error: string | null;
  featuredMovie: OMDbMovie | null;
  
  fetchTrending: () => Promise<void>;
  fetchTopRated: () => Promise<void>;
  fetchPopular: () => Promise<void>;
  searchMovies: (query: string) => Promise<void>;
  getMovieDetails: (id: string) => Promise<void>;
  setSelectedMovie: (movie: OMDbMovie | null) => void;
  setFeaturedMovie: (movie: OMDbMovie | null) => void;
  clearSearch: () => void;
}

export const useOMDbStore = create<MovieState>((set, get) => ({
  trending: [],
  topRated: [],
  popular: [],
  searchResults: [],
  selectedMovie: null,
  isLoading: false,
  searchLoading: false,
  error: null,
  featuredMovie: null,

  fetchTrending: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/omdb/trending');
      const movies = response.data.data || [];
      set({ trending: movies, isLoading: false });
      
      // Set first movie as featured if none selected
      if (!get().featuredMovie && movies.length > 0) {
        // Fetch full details for featured movie
        const featured = movies[0];
        if (featured.imdbID) {
          const detailsResponse = await api.get(`/omdb/${featured.imdbID}`);
          set({ featuredMovie: detailsResponse.data.data });
        }
      }
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch trending movies', isLoading: false });
    }
  },

  fetchTopRated: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/omdb/top-rated');
      set({ topRated: response.data.data || [], isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch top rated movies', isLoading: false });
    }
  },

  fetchPopular: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/omdb/popular');
      set({ popular: response.data.data || [], isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch popular movies', isLoading: false });
    }
  },

  searchMovies: async (query: string) => {
    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }
    
    set({ searchLoading: true, error: null });
    try {
      const response = await api.get(`/omdb/search?q=${encodeURIComponent(query)}`);
      set({ searchResults: response.data.data?.Search || [], searchLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Search failed', searchLoading: false });
    }
  },

  getMovieDetails: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/omdb/${id}`);
      set({ selectedMovie: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch movie details', isLoading: false });
    }
  },

  setSelectedMovie: (movie) => set({ selectedMovie: movie }),
  
  setFeaturedMovie: (movie) => set({ featuredMovie: movie }),

  clearSearch: () => set({ searchResults: [] })
}));
