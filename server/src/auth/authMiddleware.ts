// /server/src/auth/authMiddleware.ts

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from './jwtService';

// Extend the Express Request interface to include the user data
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    roleName: string;
    isOwner?: boolean; // Used later for ownership checks
  };
}

/**
 * Middleware to verify JWT and attach user data to the request.
 */
export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // 1. Extract token from Authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  // 2. Verify and decode the token
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(403).json({ error: 'Authentication failed: Invalid token' });
  }

  // 3. Attach user data to the request
  req.user = {
    userId: payload.userId,
    roleName: payload.roleName,
  };

  next();
};