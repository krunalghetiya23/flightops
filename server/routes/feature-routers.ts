import type { Router } from 'express';
import { emailRouter } from './email.routes.js';
import { googleAuthRouter } from './google-auth.routes.js';

/**
 * Feature routers contributed by installed platform snippets. Mounted in
 * server/index.ts BEFORE the main apiRouter. Snippets register their router by
 * inserting an import above and an entry at the @octiq-feature-routers marker
 * (idempotent merges) — this file survives backend code regeneration.
 * Default (no snippets): empty.
 */
export const featureRouters: Array<{ basePath: string; router: Router }> = [
  { basePath: '/api/auth', router: googleAuthRouter },
  { basePath: '/api/email', router: emailRouter },
  // @octiq-feature-routers
];
