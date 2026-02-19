import { Request, Response, NextFunction } from 'express';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 5; // 5 attempts per window

export const loginRateLimiter = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const identifier = req.ip || 'unknown';
  const now = Date.now();

  const entry = rateLimitMap.get(identifier);

  if (!entry || now > entry.resetTime) {
    // New window or expired window
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS
    });
    next();
    return;
  }

  // Check if limit exceeded
  if (entry.count >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
    res.status(429).json({
      success: false,
      error: 'Too many login attempts. Please try again later.',
      retryAfter
    });
    return;
  }

  // Increment count
  entry.count++;
  next();
};

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, RATE_LIMIT_WINDOW_MS);
