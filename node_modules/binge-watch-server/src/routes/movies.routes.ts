import { Router } from 'express';
import {
  searchMovies,
  getMovieById,
  getMoviesList,
  getSeriesList,
  getPopularCurated,
} from '../controllers/movies.controller.js';
import { validateOMDbResponse } from '../middleware/omdbValidator.js';

const router = Router();

// Apply OMDb validation middleware to all routes
router.use(validateOMDbResponse);

// Search endpoint
router.get('/search', searchMovies);

// Get movie by ID
router.get('/movie/:id', getMovieById);

// Get list of movies only (type=movie)
router.get('/list/movies', getMoviesList);

// Get list of series only (type=series)
router.get('/list/series', getSeriesList);

// Get popular list (curated titles)
router.get('/list/popular', getPopularCurated);

// Legacy routes for backward compatibility
router.get('/trending', getPopularCurated);
router.get('/top-rated', getMoviesList);
router.get('/popular', getPopularCurated);
router.get('/:id', getMovieById);

export default router;
