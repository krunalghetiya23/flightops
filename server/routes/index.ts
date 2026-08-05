import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { adminRouter } from './admin.routes.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import { registry } from '../openapi/registry.js';
import { healthResponseSchema } from '../db/contract.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/admin', authMiddleware, requireRole('admin'), adminRouter);

// ─── GET /api/health ──────────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/health',
  tags: ['system'],
  summary: 'Liveness probe',
  responses: {
    200: { description: 'Service is up', content: { 'application/json': { schema: healthResponseSchema } } },
  },
});
apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
