import { Request, Response, NextFunction } from 'express';
import { omdbService, OMDbMovie } from '../services/omdb.service.js';
import { AppError } from '../middleware/errorHandler.js';

export const searchMovies = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { q, type } = req.query;

    if (!q || typeof q !== 'string') {
      throw new AppError('Query parameter required', 400);
    }

    if (q.length < 2) {
      throw new AppError('Query must be at least 2 characters', 400);
    }

    const result = await omdbService.searchMovies(q, 1, type as string);

    if (!result) {
      res.json({
        success: true,
        data: { Search: [], totalResults: '0', Response: 'True' }
      });
      return;
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const getMovieById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new AppError('Movie ID required', 400);
    }

    const movie = await omdbService.getMovieById(id);

    if (!movie) {
      throw new AppError('Movie not found', 404);
    }

    res.json({
      success: true,
      data: movie
    });
  } catch (error) {
    next(error);
  }
};

export const getTrendingMovies = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const movies = await omdbService.getTrendingMovies();

    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    next(error);
  }
};

export const getTopRatedMovies = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const movies = await omdbService.getTopRatedMovies();

    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    next(error);
  }
};

export const getPopularMovies = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const movies = await omdbService.getPopularMovies();

    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    next(error);
  }
};

// Get list of movies only (type=movie)
export const getMoviesList = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const movieQueries = ['action', 'comedy', 'drama', 'thriller', 'adventure', 'sci-fi'];
    const movies: OMDbMovie[] = [];
    const seenIds = new Set<string>();

    for (const query of movieQueries) {
      try {
        const result = await omdbService.searchMovies(query, 1, 'movie');
        if (result?.Search) {
          for (const movie of result.Search) {
            if (!seenIds.has(movie.imdbID) && movie.Poster && movie.Poster !== 'N/A') {
              seenIds.add(movie.imdbID);
              movies.push(movie);
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching movies for query ${query}:`, error);
      }
    }

    const shuffled = movies.sort(() => 0.5 - Math.random()).slice(0, 24);

    res.json({
      success: true,
      data: shuffled
    });
  } catch (error) {
    next(error);
  }
};

// Get list of series only (type=series)
export const getSeriesList = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const seriesQueries = ['game of thrones', 'breaking bad', 'stranger things', 'the crown', 'friends', 'the office'];
    const series: OMDbMovie[] = [];
    const seenIds = new Set<string>();

    for (const query of seriesQueries) {
      try {
        const result = await omdbService.searchMovies(query, 1, 'series');
        if (result?.Search) {
          for (const show of result.Search) {
            if (!seenIds.has(show.imdbID) && show.Poster && show.Poster !== 'N/A') {
              seenIds.add(show.imdbID);
              series.push(show);
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching series for query ${query}:`, error);
      }
    }

    const shuffled = series.sort(() => 0.5 - Math.random()).slice(0, 24);

    res.json({
      success: true,
      data: shuffled
    });
  } catch (error) {
    next(error);
  }
};

// Curated popular titles
const POPULAR_TITLES = [
  'Avengers',
  'Batman',
  'Inception',
  'Interstellar',
  'Joker',
  'Titanic',
  'Avatar',
  'Spider-Man',
  'The Dark Knight',
  'Pulp Fiction',
  'Forrest Gump',
  'The Matrix',
  'Gladiator',
  'The Godfather',
  'Star Wars'
];

// Get popular curated list
export const getPopularCurated = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const movies: OMDbMovie[] = [];
    const seenIds = new Set<string>();

    for (const title of POPULAR_TITLES) {
      try {
        const result = await omdbService.searchMovies(title, 1);
        if (result?.Search && result.Search.length > 0) {
          const firstResult = result.Search[0];
          if (!seenIds.has(firstResult.imdbID) && firstResult.Poster && firstResult.Poster !== 'N/A') {
            seenIds.add(firstResult.imdbID);
            // Get full details for the movie
            const fullMovie = await omdbService.getMovieById(firstResult.imdbID, false);
            if (fullMovie) {
              movies.push(fullMovie);
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching popular title ${title}:`, error);
      }
    }

    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    next(error);
  }
};
