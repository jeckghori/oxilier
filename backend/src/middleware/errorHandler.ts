import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(err);

  if (err.message.includes('Unique constraint')) {
    res.status(409).json({ error: 'Email already exists' });
    return;
  }

  res.status(500).json({ error: 'Internal server error' });
}
