import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { hashPassword, comparePassword, hashToken, compareToken } from '../utils/password.js';
import { generateTokenPair, generateAccessToken } from '../utils/token.js';
import { registerSchema, loginSchema } from '../utils/validation.js';
import { z } from 'zod';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Validate input
    const validatedData = registerSchema.parse(req.body);
    const { username, email, phone, password } = validatedData;

    // Check for existing user by username
    const existingUsername = await prisma.user.findUnique({
      where: { username }
    });
    if (existingUsername) {
      throw new AppError('Username already taken', 409);
    }

    // Check for existing user by email
    const existingEmail = await prisma.user.findUnique({
      where: { email }
    });
    if (existingEmail) {
      throw new AppError('Email already registered', 409);
    }

    // Check for existing user by phone
    const existingPhone = await prisma.user.findUnique({
      where: { phone }
    });
    if (existingPhone) {
      throw new AppError('Phone number already registered', 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    await prisma.user.create({
      data: {
        username,
        email,
        phone,
        password: hashedPassword
      }
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please log in.'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
      return;
    }
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Validate input
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    // Compare password
    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401);
    }

    // Generate tokens
    const { accessToken, refreshToken, expiresAt } = generateTokenPair(user.id);

    // Hash refresh token and store in DB
    const hashedRefreshToken = hashToken(refreshToken);
    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken: hashedRefreshToken,
        expiresAt
      }
    });

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    // Return access token in response
    res.json({
      success: true,
      data: {
        accessToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
      return;
    }
    next(error);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      throw new AppError('Refresh token required', 401);
    }

    // Find all non-expired sessions for the user and check token
    const sessions = await prisma.session.findMany({
      where: {
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        user: true
      }
    });

    // Find matching session by comparing hashed tokens
    let validSession = null;
    for (const session of sessions) {
      const isMatch = await compareToken(refreshToken, session.refreshToken);
      if (isMatch) {
        validSession = session;
        break;
      }
    }

    if (!validSession) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Delete old session
    await prisma.session.delete({
      where: { id: validSession.id }
    });

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken, expiresAt } = generateTokenPair(validSession.userId);

    // Store new refresh token
    const hashedNewRefreshToken = hashToken(newRefreshToken);
    await prisma.session.create({
      data: {
        userId: validSession.userId,
        refreshToken: hashedNewRefreshToken,
        expiresAt
      }
    });

    // Set new refresh token as cookie
    res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      data: {
        accessToken
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      // Find and delete session
      const sessions = await prisma.session.findMany({
        where: {
          expiresAt: {
            gt: new Date()
          }
        }
      });

      for (const session of sessions) {
        const isMatch = await compareToken(refreshToken, session.refreshToken);
        if (isMatch) {
          await prisma.session.delete({
            where: { id: session.id }
          });
          break;
        }
      }

      // Clear cookie
      res.clearCookie('refreshToken');
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const logoutAll = async (
  req: Request & { userId?: string },
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new AppError('Not authenticated', 401);
    }

    // Delete all sessions for user
    await prisma.session.deleteMany({
      where: { userId }
    });

    // Clear cookie
    res.clearCookie('refreshToken');

    res.json({
      success: true,
      message: 'Logged out from all devices'
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: Request & { userId?: string },
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new AppError('Not authenticated', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
