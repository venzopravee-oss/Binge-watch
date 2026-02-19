import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler.js';

interface OMDbMovie {
  imdbID?: string;
  Title?: string;
  Year?: string;
  Poster?: string;
  Type?: string;
  imdbRating?: string;
  Plot?: string;
  Genre?: string;
  Director?: string;
  Actors?: string;
  Runtime?: string;
  Released?: string;
  Rated?: string;
}

export const validateOMDbResponse = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const originalJson = res.json.bind(res);

  res.json = (data: unknown) => {
    // Validate that data originates from OMDb
    if (data && typeof data === 'object') {
      const responseData = data as { 
        success?: boolean; 
        data?: OMDbMovie | OMDbMovie[] | { Search?: OMDbMovie[] };
        source?: string;
      };

      if (responseData.success && responseData.data) {
        // Check if data has OMDb-specific fields
        const validateMovie = (movie: OMDbMovie): boolean => {
          const hasRequiredFields = movie.imdbID && movie.Title && movie.Year;
          const hasOMDbStructure = 
            movie.hasOwnProperty('imdbID') || 
            movie.hasOwnProperty('Title') || 
            movie.hasOwnProperty('Year') ||
            movie.hasOwnProperty('Poster');
          
          if (!hasRequiredFields || !hasOMDbStructure) {
            console.error('Data validation failed: Movie data does not match OMDb structure', movie);
            return false;
          }
          return true;
        };

        let isValid = true;

        if (Array.isArray(responseData.data)) {
          isValid = responseData.data.every(validateMovie);
        } else if (typeof responseData.data === 'object' && 'Search' in responseData.data) {
          const searchData = responseData.data as { Search: OMDbMovie[] };
          if (Array.isArray(searchData.Search)) {
            isValid = searchData.Search.every(validateMovie);
          }
        } else if (typeof responseData.data === 'object') {
          isValid = validateMovie(responseData.data as OMDbMovie);
        }

        if (!isValid) {
          res.status(500);
          return originalJson({
            success: false,
            error: 'Data source validation failed. Movie data may have been altered.'
          });
        }

        // Log successful validation
        console.log(`[OMDb Validation] Response validated successfully at ${new Date().toISOString()}`);

        // Add source marker
        responseData.source = 'OMDb';
      }
    }

    return originalJson(data);
  };

  next();
};
