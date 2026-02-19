import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';

interface Movie {
  id: string;
  title: string;
  genre: string | null;
  rating: number | null;
  watched: boolean;
}

export const getRecommendations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as Request & { userId: string }).userId;

    // Get user's watched movies
    const userMovies = await prisma.movie.findMany({
      where: { userId, watched: true },
      select: { genre: true, rating: true, title: true }
    });

    // Get all movies from other users (for collaborative filtering)
    const otherUsersMovies = await prisma.movie.findMany({
      where: { 
        userId: { not: userId },
        watched: true
      },
      select: { title: true, genre: true, rating: true, userId: true },
      distinct: ['title']
    });

    // Calculate user's genre preferences
    const genreStats: Record<string, { count: number; avgRating: number }> = {};
    userMovies.forEach((movie) => {
      if (movie.genre) {
        const genres = movie.genre.split(',').map(g => g.trim().toLowerCase());
        genres.forEach((genre) => {
          if (!genreStats[genre]) {
            genreStats[genre] = { count: 0, avgRating: 0 };
          }
          genreStats[genre].count++;
          genreStats[genre].avgRating += movie.rating || 5;
        });
      }
    });

    // Normalize ratings
    Object.keys(genreStats).forEach((genre) => {
      genreStats[genre].avgRating = genreStats[genre].avgRating / genreStats[genre].count;
    });

    // Sort genres by preference score (count * avgRating)
    const preferredGenres = Object.entries(genreStats)
      .sort((a, b) => (b[1].count * b[1].avgRating) - (a[1].count * a[1].avgRating))
      .slice(0, 5)
      .map(([genre]) => genre);

    // Get user's movie titles to exclude
    const userMovieTitles = new Set(userMovies.map(m => m.title.toLowerCase()));

    // Score recommendations
    const scoredRecommendations = otherUsersMovies
      .filter((movie) => !userMovieTitles.has(movie.title.toLowerCase()))
      .map((movie) => {
        let score = 0;
        
        // Genre match score
        if (movie.genre) {
          const movieGenres = movie.genre.split(',').map(g => g.trim().toLowerCase());
          movieGenres.forEach((genre) => {
            const genreIndex = preferredGenres.indexOf(genre);
            if (genreIndex !== -1) {
              score += (5 - genreIndex) * 10; // Higher score for top preferred genres
            }
          });
        }

        // Rating score (normalized to 0-10)
        if (movie.rating) {
          score += movie.rating;
        }

        return { ...movie, score };
      })
      .sort((a, b) => b.score - a.score);

    // Remove duplicates and get top 10
    const seen = new Set<string>();
    const recommendations = scoredRecommendations
      .filter((movie) => {
        if (seen.has(movie.title.toLowerCase())) return false;
        seen.add(movie.title.toLowerCase());
        return true;
      })
      .slice(0, 10);

    // Also suggest based on user's unrated/unwatched movies with similar genres
    const toWatchMovies = await prisma.movie.findMany({
      where: { userId, watched: false },
      select: { id: true, title: true, genre: true }
    });

    const prioritizedToWatch = toWatchMovies
      .map((movie) => {
        let priority = 0;
        if (movie.genre) {
          const movieGenres = movie.genre.split(',').map(g => g.trim().toLowerCase());
          movieGenres.forEach((genre) => {
            if (preferredGenres.includes(genre)) {
              priority += 5;
            }
          });
        }
        return { ...movie, priority };
      })
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 5);

    res.json({
      success: true,
      data: {
        basedOnHistory: recommendations,
        fromYourList: prioritizedToWatch,
        topGenres: preferredGenres
      }
    });
  } catch (error) {
    next(error);
  }
};
