import type { Router } from 'express';

/**
 * Feature routers contributed by installed platform snippets. Mounted in
 * server/index.ts BEFORE the main apiRouter. Snippets register their router by
 * inserting an import above and an entry at the @octiq-feature-routers marker
 * (idempotent merges) — this file survives backend code regeneration.
 * Default (no snippets): empty.
 */
export const featureRouters: Array<{ basePath: string; router: Router }> = [
  // @octiq-feature-routers
];
