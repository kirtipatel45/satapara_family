import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { User, UserRole } from '../types';
import { findById } from '../services/dataStore';

export interface AuthPayload {
  userId: string;
  role: UserRole;
  phone: string;
  familyId?: string;
}

export interface AuthedRequest extends Request {
  user?: User;
}

export function signToken(user: User): string {
  const payload: AuthPayload = {
    userId: user.id,
    role: user.role,
    phone: user.phone,
    familyId: user.familyId,
  };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] });
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }
  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const user = await findById<User>('users', decoded.userId);
    if (!user) {
      res.status(401).json({ success: false, message: 'Account not found' });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Insufficient permissions' });
      return;
    }
    next();
  };
}

export async function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(header.slice(7), env.jwtSecret) as AuthPayload;
      const user = await findById<User>('users', decoded.userId);
      if (user) req.user = user;
    } catch {
      // ignore invalid optional token
    }
  }
  next();
}
