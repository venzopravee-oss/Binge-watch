import axios from 'axios';
import { cache } from '../utils/cache.js';
import { getBackdropUrl } from './tmdb.service.js';

const OMDB_API_KEY = process.env.OMDB_API_KEY;
const OMDB_BASE_URL = process.env.OMDB_BASE_URL || 'https://www.omdbapi.com';

export interface OMDbMovie {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  backdrop?: string | null;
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

export interface OMDbSearchResult {
  Search: OMDbMovie[];
  totalResults: string;
  Response: string;
}

class OMDbService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = OMDB_API_KEY || '';
    this.baseUrl = OMDB_BASE_URL;

    if (!this.apiKey) {
      console.warn('OMDB_API_KEY not set. OMDb API calls will fail.');
    }
  }

  async searchMovies(query: string, page: number = 1, type?: string): Promise<OMDbSearchResult | null> {
    const cacheKey = `search:${query}:${page}:${type || 'all'}`;
    const cached = cache.get<OMDbSearchResult>(cacheKey);
    if (cached) return cached;

    try {
      const params: any = {
        apikey: this.apiKey,
        s: query,
        page: page,
      };
      
      // Only add type if specified
      if (type) {
        params.type = type;
      }

      const response = await axios.get(this.baseUrl, {
        params,
        timeout: 10000
      });

      if (response.data.Response === 'False') {
        return null;
      }

      cache.set(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('OMDb search error:', error);
      return null;
    }
  }

  async getMovieById(id: string, fetchBackdrop: boolean = true): Promise<OMDbMovie | null> {
    const cacheKey = `movie:${id}`;
    const cached = cache.get<OMDbMovie>(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          apikey: this.apiKey,
          i: id,
          plot: 'full'
        },
        timeout: 10000
      });

      if (response.data.Response === 'False') {
        return null;
      }

      const movie: OMDbMovie = response.data;

      // Fetch TMDB backdrop for hero banner
      if (fetchBackdrop && movie.Title) {
        try {
          const backdropUrl = await getBackdropUrl(movie.Title);
          if (backdropUrl) {
            movie.backdrop = backdropUrl;
            console.log(`[OMDb] Added TMDB backdrop for: ${movie.Title}`);
          }
        } catch (error) {
          console.warn(`[OMDb] Failed to fetch backdrop for: ${movie.Title}`);
        }
      }

      cache.set(cacheKey, movie);
      return movie;
    } catch (error) {
      console.error('OMDb get movie error:', error);
      return null;
    }
  }

  async getTrendingMovies(): Promise<OMDbMovie[]> {
    const trendingQueries = ['marvel', 'star wars', 'batman', 'avengers', 'action', '2023', '2024'];
    const cacheKey = 'trending';
    const cached = cache.get<OMDbMovie[]>(cacheKey);
    if (cached) return cached;

    const movies: OMDbMovie[] = [];
    const seenIds = new Set<string>();

    for (const query of trendingQueries) {
      try {
        const result = await this.searchMovies(query, 1);
        if (result?.Search) {
          for (const movie of result.Search) {
            if (!seenIds.has(movie.imdbID) && movie.Poster && movie.Poster !== 'N/A') {
              seenIds.add(movie.imdbID);
              movies.push(movie);
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching trending for query ${query}:`, error);
      }
    }

    // Shuffle and take top 20
    const shuffled = movies.sort(() => 0.5 - Math.random()).slice(0, 20);
    cache.set(cacheKey, shuffled);
    return shuffled;
  }

  async getTopRatedMovies(): Promise<OMDbMovie[]> {
    const cacheKey = 'top_rated';
    const cached = cache.get<OMDbMovie[]>(cacheKey);
    if (cached) return cached;

    const popularIds = [
      'tt0111161', 'tt0068646', 'tt0071562', 'tt0468569', 'tt0050083',
      'tt0108052', 'tt0167260', 'tt0137523', 'tt0120689', 'tt0109830',
      'tt0133093', 'tt0099685', 'tt0073486', 'tt0047478', 'tt0317248'
    ];

    const movies: OMDbMovie[] = [];

    for (const id of popularIds) {
      try {
        const movie = await this.getMovieById(id);
        if (movie && movie.imdbRating && parseFloat(movie.imdbRating) >= 8.0) {
          movies.push(movie);
        }
      } catch (error) {
        console.error(`Error fetching movie ${id}:`, error);
      }
    }

    // Sort by rating
    const sorted = movies.sort((a, b) => {
      const ratingA = parseFloat(a.imdbRating || '0');
      const ratingB = parseFloat(b.imdbRating || '0');
      return ratingB - ratingA;
    });

    cache.set(cacheKey, sorted);
    return sorted;
  }

  async getMovieWithBackdrop(title: string): Promise<OMDbMovie | null> {
    // First search for the movie
    const searchResult = await this.searchMovies(title, 1);
    if (!searchResult?.Search || searchResult.Search.length === 0) {
      return null;
    }

    // Get the first result with full details and backdrop
    const firstResult = searchResult.Search[0];
    return this.getMovieById(firstResult.imdbID, true);
  }

  async getPopularMovies(): Promise<OMDbMovie[]> {
    const cacheKey = 'popular';
    const cached = cache.get<OMDbMovie[]>(cacheKey);
    if (cached) return cached;

    const popularQueries = ['action', 'comedy', 'drama', 'thriller', 'horror'];
    const movies: OMDbMovie[] = [];
    const seenIds = new Set<string>();

    for (const query of popularQueries) {
      try {
        const result = await this.searchMovies(query, 1);
        if (result?.Search) {
          for (const movie of result.Search) {
            if (!seenIds.has(movie.imdbID) && movie.Poster && movie.Poster !== 'N/A') {
              seenIds.add(movie.imdbID);
              movies.push(movie);
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching popular for query ${query}:`, error);
      }
    }

    const shuffled = movies.sort(() => 0.5 - Math.random()).slice(0, 20);
    cache.set(cacheKey, shuffled);
    return shuffled;
  }
}

export const omdbService = new OMDbService();
