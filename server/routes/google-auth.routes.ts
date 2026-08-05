import { Router } from 'express';
import { makeExpressCallback, type HttpRequest, type HttpResponse } from '../middleware/make-callback.js';
import { registry } from '../openapi/registry.js';
import { authTokensSchema, errorResponseSchema, loginSchema } from '../db/contract.js';
import { googleLogin } from '../use-cases/auth/google.js';

export const googleAuthRouter = Router();

// Importing this file (via feature-routers.ts) runs this registration as a side-effect.
registry.registerPath({
  method: 'post',
  path: '/api/auth/google',
  operationId: 'googleLogin',
  tags: ['auth'],
  summary: 'Exchange a broker-issued Google OAuth token for app access + refresh tokens',
  request: { body: { content: { 'application/json': { schema: loginSchema.partial() } } } },
  responses: {
    200: { description: 'Authenticated', content: { 'application/json': { schema: authTokensSchema } } },
    400: { description: 'Missing token', content: { 'application/json': { schema: errorResponseSchema } } },
    401: { description: 'Invalid broker token', content: { 'application/json': { schema: errorResponseSchema } } },
  },
});

async function handleGoogle(httpRequest: HttpRequest): Promise<HttpResponse> {
  const { token } = httpRequest.body as Record<string, unknown>;
  if (!token || typeof token !== 'string') {
    return { statusCode: 400, body: { error: 'token is required' } };
  }
  const result = await googleLogin({ token });
  return { statusCode: 200, body: result };
}

// Mounted at basePath '/api/auth' by feature-routers.ts → final path POST /api/auth/google.
googleAuthRouter.post('/google', makeExpressCallback(handleGoogle));
