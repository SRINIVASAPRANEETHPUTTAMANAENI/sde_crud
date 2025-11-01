// /server/src/auth/jwtService.ts

import jwt from 'jsonwebtoken';

// --- Configuration (Update with a real, strong secret in .env) ---
const JWT_SECRET = process.env.JWT_SECRET || 'your-default-jwt-secret-key';
const JWT_EXPIRY = '7d';

interface TokenPayload {
  userId: number;
  roleName: string; // The role name is critical for RBAC middleware
}

/**
 * Creates a JSON Web Token (JWT) for the authenticated user.
 * @param payload - The user ID and role name.
 * @returns A signed JWT string.
 */
export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
};

/**
 * Verifies a JWT and returns the decoded payload.
 * @param token - The JWT string.
 * @returns The decoded payload or null if verification fails.
 */
export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return payload;
  } catch (error) {
    return null;
  }
};