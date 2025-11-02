// /server/src/auth/jwtService.ts

import jwt from 'jsonwebtoken';

// --- Configuration ---
// Note: Read this from .env in a production scenario
const JWT_SECRET = process.env.JWT_SECRET || 'your-default-jwt-secret-key';
const JWT_EXPIRY = '7d';

interface TokenPayload {
  userId: number;
  roleName: string; 
}

/**
 * Creates a JSON Web Token (JWT) for the authenticated user.
 */
export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
};

/**
 * Verifies a JWT and returns the decoded payload.
 */
export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return payload;
  } catch (error) {
    return null;
  }
};
