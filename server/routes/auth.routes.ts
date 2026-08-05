import { Router } from 'express';
import { makeExpressCallback } from '../middleware/make-callback.js';
import { authMiddleware } from '../middleware/auth.js';
import { authController } from '../controllers/auth.controller.js';
import { registry } from '../openapi/registry.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  refreshSchema,
  accessTokenSchema,
  authTokensSchema,
  meResponseSchema,
  errorResponseSchema,
} from '../db/contract.js';

export const authRouter = Router();

// ─── POST /api/auth/register ──────────────────────────────────
registry.registerPath({
  method: 'post',
  path: '/api/auth/register',
  operationId: 'registerUser',
  tags: ['auth'],
  summary: 'Register a new user account',
  request: {
    body: { content: { 'application/json': { schema: registerSchema } } },
  },
  responses: {
    201: { description: 'User created', content: { 'application/json': { schema: authTokensSchema } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: errorResponseSchema } } },
    409: { description: 'Email already taken', content: { 'application/json': { schema: errorResponseSchema } } },
  },
});
authRouter.post('/register', makeExpressCallback(authController.register));

// ─── POST /api/auth/login ─────────────────────────────────────
registry.registerPath({
  method: 'post',
  path: '/api/auth/login',
  operationId: 'login',
  tags: ['auth'],
  summary: 'Exchange credentials for access and refresh tokens',
  request: {
    body: { content: { 'application/json': { schema: loginSchema } } },
  },
  responses: {
    200: { description: 'Authenticated', content: { 'application/json': { schema: authTokensSchema } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: errorResponseSchema } } },
    401: { description: 'Invalid credentials', content: { 'application/json': { schema: errorResponseSchema } } },
  },
});
authRouter.post('/login', makeExpressCallback(authController.login));

registry.registerPath({
  method: 'post',
  path: '/api/auth/change-password',
  operationId: 'changePassword',
  tags: ['auth'],
  summary: 'Change password (required for bootstrap accounts)',
  request: {
    body: { content: { 'application/json': { schema: changePasswordSchema } } },
  },
  responses: {
    200: { description: 'Password updated' },
    400: { description: 'Validation error', content: { 'application/json': { schema: errorResponseSchema } } },
    401: { description: 'Invalid credentials', content: { 'application/json': { schema: errorResponseSchema } } },
  },
});
authRouter.post('/change-password', makeExpressCallback(authController.changePassword));

// ─── POST /api/auth/refresh ───────────────────────────────────
registry.registerPath({
  method: 'post',
  path: '/api/auth/refresh',
  operationId: 'refreshToken',
  tags: ['auth'],
  summary: 'Mint a new access token from a refresh token',
  request: {
    body: { content: { 'application/json': { schema: refreshSchema } } },
  },
  responses: {
    200: { description: 'New access token', content: { 'application/json': { schema: accessTokenSchema } } },
    400: { description: 'Missing refresh token', content: { 'application/json': { schema: errorResponseSchema } } },
    401: { description: 'Invalid or expired refresh token', content: { 'application/json': { schema: errorResponseSchema } } },
  },
});
authRouter.post('/refresh', makeExpressCallback(authController.refresh));

// ─── GET /api/auth/me ─────────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/auth/me',
  operationId: 'getCurrentUser',
  tags: ['auth'],
  summary: 'Get the currently authenticated user',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'Current user', content: { 'application/json': { schema: meResponseSchema } } },
    401: { description: 'Not authenticated', content: { 'application/json': { schema: errorResponseSchema } } },
  },
});
authRouter.get('/me', authMiddleware, makeExpressCallback(authController.getMe));
