import axios from 'axios';
import { cache } from '../utils/cache.js';

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = process.env.TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p';

// Cache TTL: 24 hours for TMDB data
const TMDB_CACHE_TTL = 24 * 60 * 60 * 1000;

interface TMDBSearchResult {
  id: number;
  title: string;
  backdrop_path: string | null;
  poster_path: string | null;
  release_date: string;
  overview: string;
}

interface TMDBMovieDetails {
  id: number;
  title: string;
  backdrop_path: string | null;
  poster_path: string | null;
  overview: string;
  runtime: number | null;
  genres: { id: number; name: string }[];
  release_date: string;
  vote_average: number;
}

/**
 * Search TMDB for a movie by title
 */
export async function searchMovie(title: string): Promise<TMDBSearchResult | null> {
  const cacheKey = `tmdb_search_${title.toLowerCase().replace(/\s+/g, '_')}`;
  
  // Check cache first
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[TMDB] Cache hit for search: ${title}`);
    return cached;
  }

  try {
    console.log(`[TMDB] Searching for: ${title}`);
    
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: title,
        language: 'en-US',
        page: 1,
        include_adult: false,
      },
      timeout: 5000,
    });

    const results = response.data.results as TMDBSearchResult[];
    
    if (results && results.length > 0) {
      // Get first result with backdrop, or first result if no backdrop
      const movieWithBackdrop = results.find(m => m.backdrop_path) || results[0];
      
      // Cache the result
      cache.set(cacheKey, movieWithBackdrop, TMDB_CACHE_TTL);
      
      return movieWithBackdrop;
    }
    
    return null;
  } catch (error) {
    console.error('[TMDB] Search error:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

/**
 * Get movie details by TMDB ID
 */
export async function getMovieDetails(tmdbId: number): Promise<TMDBMovieDetails | null> {
  const cacheKey = `tmdb_details_${tmdbId}`;
  
  // Check cache first
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[TMDB] Cache hit for details: ${tmdbId}`);
    return cached;
  }

  try {
    console.log(`[TMDB] Fetching details for ID: ${tmdbId}`);
    
    const response = await axios.get(`${TMDB_BASE_URL}/movie/${tmdbId}`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US',
      },
      timeout: 5000,
    });

    const movie = response.data as TMDBMovieDetails;
    
    // Cache the result
    cache.set(cacheKey, movie, TMDB_CACHE_TTL);
    
    return movie;
  } catch (error) {
    console.error('[TMDB] Details error:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

/**
 * Construct full image URL from TMDB path
 */
export function getImageUrl(path: string | null, size: 'w500' | 'w780' | 'original' = 'original'): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

/**
 * Get backdrop URL for a movie title
 * This is the main function for hero banners
 */
export async function getBackdropUrl(title: string): Promise<string | null> {
  // Check if we have a cached backdrop for this title
  const cacheKey = `tmdb_backdrop_${title.toLowerCase().replace(/\s+/g, '_')}`;
  const cached = cache.get(cacheKey);
  
  if (cached) {
    console.log(`[TMDB] Cache hit for backdrop: ${title}`);
    return cached;
  }

  // Search for the movie
  const searchResult = await searchMovie(title);
  
  if (!searchResult || !searchResult.backdrop_path) {
    console.log(`[TMDB] No backdrop found for: ${title}`);
    return null;
  }

  // Construct full URL with original size for hero
  const backdropUrl = getImageUrl(searchResult.backdrop_path, 'original');
  
  if (backdropUrl) {
    // Cache the backdrop URL
    cache.set(cacheKey, backdropUrl, TMDB_CACHE_TTL);
    console.log(`[TMDB] Found backdrop for: ${title}`);
  }
  
  return backdropUrl;
}

export default {
  searchMovie,
  getMovieDetails,
  getImageUrl,
  getBackdropUrl,
};
