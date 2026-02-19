import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

export const getMovies = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { watched, search } = req.query;

    const where: {
      userId: string;
      watched?: boolean;
      title?: { contains: string; mode: 'insensitive' };
    } = { userId };

    if (watched !== undefined) {
      where.watched = watched === 'true';
    }

    if (search && typeof search === 'string') {
      where.title = { contains: search, mode: 'insensitive' };
    }

    const movies = await prisma.movie.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    next(error);
  }
};

export const getMovie = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { id } = req.params;

    const movie = await prisma.movie.findFirst({
      where: { id, userId }
    });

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

export const createMovie = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { title, description, genre, rating, watched, watchDate, totalEpisodes, currentEpisode } = req.body;

    const movie = await prisma.movie.create({
      data: {
        title,
        description,
        genre,
        rating,
        watched: watched || false,
        watchDate: watchDate ? new Date(watchDate) : null,
        totalEpisodes,
        currentEpisode: currentEpisode || 0,
        userId
      }
    });

    res.status(201).json({
      success: true,
      data: movie
    });
  } catch (error) {
    next(error);
  }
};

export const updateMovie = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { id } = req.params;
    const { title, description, genre, rating, watched, watchDate, totalEpisodes, currentEpisode } = req.body;

    const existingMovie = await prisma.movie.findFirst({
      where: { id, userId }
    });

    if (!existingMovie) {
      throw new AppError('Movie not found', 404);
    }

    const movie = await prisma.movie.update({
      where: { id },
      data: {
        title,
        description,
        genre,
        rating,
        watched,
        watchDate: watchDate ? new Date(watchDate) : null,
        totalEpisodes,
        currentEpisode
      }
    });

    res.json({
      success: true,
      data: movie
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMovie = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { id } = req.params;

    const existingMovie = await prisma.movie.findFirst({
      where: { id, userId }
    });

    if (!existingMovie) {
      throw new AppError('Movie not found', 404);
    }

    await prisma.movie.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Movie deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
