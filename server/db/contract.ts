// server/db/contract.ts — ALL types derived from schema. Never define interfaces manually.
// The side-effect import below anchors zod-to-openapi's TS declaration merging
// in this file's compilation context so `.openapi(...)` typechecks on every
// Zod schema. Runtime activation lives in `server/openapi/extend-zod.ts` and
// happens once at app/CLI bootstrap; this import is purely for the types.
import '@asteasolutions/zod-to-openapi';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { users } from './schema.js';

// ─── User types (derived from schema) ─────────────────────────
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// ─── User validators (derived from schema) ────────────────────
export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email('Invalid email format'),
}).omit({ id: true, createdAt: true, updatedAt: true });

export const selectUserSchema = createSelectSchema(users).openapi('User');

// ─── Auth-specific schemas ────────────────────────────────────
// Registration needs password (not passwordHash), so we extend.
export const registerSchema = insertUserSchema
  .omit({ passwordHash: true, role: true, mustChangePassword: true })
  .extend({ password: z.string().min(6, 'Password must be at least 6 characters') })
  .openapi('RegisterInput', {
    description: 'Payload for creating a new user account.',
  });

export const loginSchema = z
  .object({
    email: z.string().email('Invalid email format').openapi({ example: 'user@example.com' }),
    password: z.string().min(1, 'Password is required'),
  })
  .openapi('LoginInput', {
    description: 'Payload for exchanging credentials for tokens.',
  });

export const changePasswordSchema = z
  .object({
    email: z.string().email('Invalid email format'),
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  })
  .openapi('ChangePasswordInput');

// ─── Shared response schemas referenced by routes/openapi ────
export const authTokensSchema = z
  .object({
    user: selectUserSchema,
    accessToken: z.string().openapi({ description: 'Short-lived JWT access token.' }),
    refreshToken: z.string().openapi({ description: 'Long-lived JWT refresh token.' }),
  })
  .openapi('AuthTokens');

export const refreshSchema = z
  .object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  })
  .openapi('RefreshInput');

export const accessTokenSchema = z
  .object({
    accessToken: z.string(),
  })
  .openapi('AccessToken');

export const meResponseSchema = z
  .object({
    user: selectUserSchema,
  })
  .openapi('MeResponse');

export const healthResponseSchema = z
  .object({
    status: z.literal('ok'),
    timestamp: z.string().openapi({ description: 'ISO-8601 timestamp.' }),
  })
  .openapi('HealthResponse');

export const errorResponseSchema = z
  .object({
    error: z.string(),
    field: z.string().optional(),
  })
  .openapi('ErrorResponse');
