import { Request, Response, NextFunction } from 'express';
export function notFound(req: Request, res: Response) {
  res.status(404).json({ success:false, message:`Route not found: ${req.method} ${req.path}` });
}
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error(err.message);
  res.status(500).json({ success:false, message:'Server error. আবার চেষ্টা করো।' });
}
