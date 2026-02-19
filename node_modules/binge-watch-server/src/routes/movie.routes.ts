import { Router } from 'express';
import {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie
} from '../controllers/movie.controller.js';
import { authenticate } from '../middleware/auth.js';
import { movieValidation } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/', getMovies);
router.get('/:id', getMovie);
router.post('/', movieValidation, createMovie);
router.put('/:id', movieValidation, updateMovie);
router.delete('/:id', deleteMovie);

export default router;
