/**
 * OpenAPI registry & document builder
 * -----------------------------------
 * Single source of truth for `/openapi.json` and `/docs`: route handlers and
 * Zod schemas register themselves here, and `buildOpenApi()` produces the
 * OpenAPI 3.0 document by reflecting the registered shapes — there is no
 * separate JSON file or hand-maintained spec to drift out of sync.
 *
 *   1. Zod schemas in `server/db/contract.ts` are decorated with `.openapi(...)`
 *      so OpenAPI can describe them by name (refs in `components.schemas`).
 *   2. Each route file imports `registry` and calls `registry.registerPath({
 *      method, path, request, responses })` next to the matching `router.METHOD`.
 *   3. Route files run their `registerPath` calls as a side-effect when they
 *      are first imported. `server/index.ts` imports `routes/index.js` before
 *      `openapi/mount.js`, so by the time `buildOpenApi()` is called every
 *      route has already registered itself.
 *   4. `OpenApiGeneratorV3.generateDocument()` walks the registry and emits a
 *      strict OpenAPI 3.0.3 document.
 *
 * The `servers` field is intentionally left empty: Swagger UI and other
 * consumers treat the spec URL as the implicit base, and the `/docs` page
 * additionally sets a server from `window.location` so "Try it out" hits this
 * same app even behind a path prefix or reverse proxy.
 */
// `.openapi(...)` activation lives in `./extend-zod.ts`, imported as the
// first line of every entry point (server/index.ts, scripts/export-openapi.ts).
// We do NOT call extendZodWithOpenApi here — keeping a single activation
// site prevents subtle import-order regressions.
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';

export const registry = new OpenAPIRegistry();

// Re-usable security scheme — routes opt into auth with `security: [{ bearerAuth: [] }]`.
registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

export function buildOpenApi() {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.3',
    info: {
      title: 'Generated API',
      version: '1.0.0',
      description: 'Auto-generated from Zod schemas and route registrations.',
    },
    servers: [],
  });
}
