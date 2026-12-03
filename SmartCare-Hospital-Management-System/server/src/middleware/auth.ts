import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export interface AuthRequest extends Request { user?: { id: string; role: string } }

export async function protect(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ success:false, message:'Login required' });
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET missing');
    const decoded = jwt.verify(header.slice(7), secret) as { id: string };
    const user = await User.findById(decoded.id);
    if (!user || user.status !== 'active') return res.status(401).json({ success:false, message:'Account unavailable' });
    req.user = { id: String(user._id), role: user.role };
    next();
  } catch {
    return res.status(401).json({ success:false, message:'Invalid or expired token' });
  }
}

export function allowRoles(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success:false, message:'Permission denied' });
    next();
  };
}
