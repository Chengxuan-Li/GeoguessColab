import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { config } from '../config';
import { createUnauthorizedError, createForbiddenError } from './errorHandler';
import { UserSession } from '@geoguesscolab/shared';

// Extend Express Request type to include session
declare global {
  namespace Express {
    interface Request {
      user?: UserSession;
    }
  }
}

export interface AdminSession {
  userId: string;
  role: 'admin';
  isAuthenticated: boolean;
}

export interface ContenderSession {
  userId: string;
  role: 'contender';
  sessionId: string;
  nickname: string;
  isAuthenticated: boolean;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  // For MVP, we'll use a simple comparison
  // In production, you'd want to hash the stored password
  return password === config.adminPassword;
}

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const session = req.session as any;
  
  if (!session || !session.isAuthenticated) {
    return next(createUnauthorizedError('Authentication required'));
  }
  
  req.user = session.user;
  next();
}

export function adminAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  const session = req.session as any;
  
  if (!session || !session.isAuthenticated || session.user?.role !== 'admin') {
    return next(createForbiddenError('Admin access required'));
  }
  
  req.user = session.user;
  next();
}

export function contenderAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  const session = req.session as any;
  
  if (!session || !session.isAuthenticated || session.user?.role !== 'contender') {
    return next(createForbiddenError('Contender access required'));
  }
  
  req.user = session.user;
  next();
}

export function loginAdmin(req: Request, res: Response, next: NextFunction) {
  const { adminPassword } = req.body;
  
  if (!adminPassword) {
    return next(createUnauthorizedError('Admin password required'));
  }
  
  verifyAdminPassword(adminPassword)
    .then(isValid => {
      if (!isValid) {
        return next(createUnauthorizedError('Invalid admin password'));
      }
      
      // Set session
      const session = req.session as any;
      session.isAuthenticated = true;
      session.user = {
        userId: 'admin',
        role: 'admin',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      };
      
      // Save the session
      session.save((err: any) => {
        if (err) {
          console.error('Session save error:', err);
          return next(err);
        }
        
        console.log('loginAdmin - Session saved:', {
          sessionId: session.id,
          isAuthenticated: session.isAuthenticated,
          user: session.user
        });
        
        res.json({
          success: true,
          message: 'Admin login successful',
          data: {
            role: 'admin',
            userId: 'admin',
          },
        });
      });
    })
    .catch(next);
}

export function logout(req: Request, res: Response, next: NextFunction) {
  req.session?.destroy((err) => {
    if (err) {
      return next(err);
    }
    
    res.clearCookie('connect.sid');
    res.json({
      success: true,
      message: 'Logout successful',
    });
  });
}

export function getCurrentUser(req: Request, res: Response, next: NextFunction) {
  const session = req.session as any;
  
  console.log('getCurrentUser - Session:', {
    exists: !!session,
    isAuthenticated: session?.isAuthenticated,
    user: session?.user,
    sessionId: session?.id
  });
  
  if (!session || !session.isAuthenticated) {
    return res.json({
      success: true,
      data: null,
    });
  }
  
  res.json({
    success: true,
    data: {
      role: session.user.role,
      userId: session.user.userId,
      ...(session.user.role === 'contender' && {
        sessionId: session.user.sessionId,
        nickname: session.user.nickname,
      }),
    },
  });
}

// Socket.IO authentication middleware
export function socketAuthMiddleware(socket: any, next: Function) {
  // For socket connections, we'll handle auth in the connection handlers
  // since we can't access express-session directly in Socket.IO
  next();
}
