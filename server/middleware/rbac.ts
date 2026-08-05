import type { Request, Response, NextFunction } from 'express';

export function requireRole(...roles: string[]) {
  return function (req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!roles.includes(user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}

export function requireOwnerOrAdmin(getResourceOwnerId: (req: Request) => Promise<number | null>) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (user.role === 'admin') {
      next();
      return;
    }
    const ownerId = await getResourceOwnerId(req);
    if (ownerId === null || ownerId !== user.userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    next();
  };
}
