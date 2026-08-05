import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { adminRouter } from './admin.routes.js';
import { adminUsersRouter } from './adminUsers/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import { registry } from '../openapi/registry.js';
import { healthResponseSchema } from '../db/contract.js';
import { flightsRouter } from './flights/index.js';
import { preferencesRouter } from './preferences/index.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/admin', authMiddleware, requireRole('admin'), adminRouter);
apiRouter.use('/admin', authMiddleware, requireRole('admin'), adminUsersRouter);
apiRouter.use('/flights', flightsRouter);
apiRouter.use('/preferences', preferencesRouter);

// ─── GET /api/health ──────────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/health',
  operationId: 'getHealth',
  tags: ['system'],
  summary: 'Liveness probe',
  responses: {
    200: { description: 'Service is up', content: { 'application/json': { schema: healthResponseSchema } } },
  },
});
apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});