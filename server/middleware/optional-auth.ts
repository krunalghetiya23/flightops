import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';

/**
 * Sets req.user when a valid Bearer token is present; NEVER rejects. Feature routers
 * (platform snippets) get opportunistic identity — e.g. payments attribute the
 * logged-in payer — while anonymous requests pass through untouched. Routes that
 * REQUIRE auth must keep using authMiddleware.
 */
export async function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.get('Authorization');
  if (header?.startsWith('Bearer ')) {
    try {
      (req as any).user = await verifyAccessToken(header.slice(7));
    } catch {
      // invalid/expired token → treat as anonymous
    }
  }
  next();
}
