import type { RequestHandler } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { HttpError } from './error.js';

declare global {
  namespace Express {
    interface Request {
      userId: string;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Authentication required');
  try {
    req.userId = verifyToken(header.slice(7));
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  next();
};
