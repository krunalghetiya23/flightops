import { Router } from 'express';
import { makeExpressCallback } from '../../middleware/make-callback.js';
import { authMiddleware } from '../../middleware/auth.js';
import { registry } from '../../openapi/registry.js';
import { userPreferencesSchema, updateUserPreferencesSchema, errorResponseSchema } from '../../db/contract.js';
import { preferencesDb } from '../../data-access/preferences/preferences.db.js';
import { makeGetPreferences } from '../../use-cases/preferences/get-preferences.js';
import { makeUpdatePreferences } from '../../use-cases/preferences/update-preferences.js';
import { makeResetPreferences } from '../../use-cases/preferences/reset-preferences.js';

export const preferencesRouter = Router();

const getPreferences = makeGetPreferences({ preferencesDb });
const updatePreferences = makeUpdatePreferences({ preferencesDb });
const resetPreferences = makeResetPreferences({ preferencesDb });

// ─── GET /api/preferences ─────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/preferences',
  operationId: 'getPreferences',
  tags: ['preferences'],
  summary: 'Get current user preferences',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'User preferences',
      content: { 'application/json': { schema: userPreferencesSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
preferencesRouter.get('/', authMiddleware, makeExpressCallback(getPreferences));

// ─── PUT /api/preferences ─────────────────────────────────────
registry.registerPath({
  method: 'put',
  path: '/api/preferences',
  operationId: 'updatePreferences',
  tags: ['preferences'],
  summary: 'Update current user preferences',
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { 'application/json': { schema: updateUserPreferencesSchema } },
    },
  },
  responses: {
    200: {
      description: 'Updated user preferences',
      content: { 'application/json': { schema: userPreferencesSchema } },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
preferencesRouter.put('/', authMiddleware, makeExpressCallback(updatePreferences));

// ─── POST /api/preferences/reset ──────────────────────────────
registry.registerPath({
  method: 'post',
  path: '/api/preferences/reset',
  operationId: 'resetPreferences',
  tags: ['preferences'],
  summary: 'Reset current user preferences to defaults',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'Reset user preferences',
      content: { 'application/json': { schema: userPreferencesSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
preferencesRouter.post('/reset', authMiddleware, makeExpressCallback(resetPreferences));