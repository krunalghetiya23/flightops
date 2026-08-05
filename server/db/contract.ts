// server/db/contract.ts — ALL types derived from schema. Never define interfaces manually.
// The side-effect import below anchors zod-to-openapi's TS declaration merging
// in this file's compilation context so `.openapi(...)` typechecks on every
// Zod schema. Runtime activation lives in `server/openapi/extend-zod.ts` and
// happens once at app/CLI bootstrap; this import is purely for the types.
import '@asteasolutions/zod-to-openapi';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { users, flights, userPreferences } from './schema.js';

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

// ─── Flight types (derived from schema) ───────────────────────
export type Flight = typeof flights.$inferSelect;
export type NewFlight = typeof flights.$inferInsert;

// ─── Flight validators ────────────────────────────────────────
export const flightSchema = createSelectSchema(flights).openapi('Flight');

export const insertFlightSchema = createInsertSchema(flights)
  .omit({ id: true, createdAt: true, updatedAt: true })
  .openapi('FlightInput');

export const flightListQuerySchema = z
  .object({
    airport: z.string().optional(),
    direction: z.enum(['arrival', 'departure', 'both']).optional(),
    airline: z.string().optional(),
    status: z.enum(['on_time', 'boarding', 'delayed', 'cancelled', 'diverted', 'landed']).optional(),
    windowStart: z.string().optional(),
    windowEnd: z.string().optional(),
    query: z.string().optional(),
    sortBy: z
      .enum(['scheduledDeparture', 'scheduledArrival', 'flightNumber', 'airline', 'status'])
      .optional(),
    sortDir: z.enum(['asc', 'desc']).optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    pageSize: z.coerce.number().int().min(1).max(200).optional().default(20),
  })
  .openapi('FlightListQuery');

export const flightListResponseSchema = z
  .object({
    data: z.array(flightSchema),
    page: z.number().int(),
    pageSize: z.number().int(),
    total: z.number().int(),
  })
  .openapi('FlightListResponse');

export const deleteResponseSchema = z
  .object({
    success: z.boolean(),
    id: z.string(),
  })
  .openapi('DeleteResponse');

// ─── User Preferences types (derived from schema) ─────────────
export type UserPreference = typeof userPreferences.$inferSelect;
export type NewUserPreference = typeof userPreferences.$inferInsert;

// ─── User Preferences validators ──────────────────────────────
export const userPreferencesSchema = z
  .object({
    defaultAirport: z.string(),
    defaultWindowHours: z.number().int().min(1).max(168),
    defaultDirection: z.enum(['arrival', 'departure', 'both']),
    tableDensity: z.enum(['compact', 'comfortable']),
  })
  .openapi('UserPreferences');

export const updateUserPreferencesSchema = z
  .object({
    defaultAirport: z.string().optional(),
    defaultWindowHours: z.number().int().min(1).max(168).optional(),
    defaultDirection: z.enum(['arrival', 'departure', 'both']).optional(),
    tableDensity: z.enum(['compact', 'comfortable']).optional(),
  })
  .openapi('UpdateUserPreferences');

// ─── AdminUsers schemas ───────────────────────────────────────
// AuthUser: the public-facing user shape returned by admin endpoints.
// Matches the contract's AuthUser interface exactly.
export const authUserSchema = z
  .object({
    id: z.string(),
    googleId: z.string().nullable(),
    email: z.string(),
    name: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    role: z.enum(['admin', 'user']),
    createdAt: z.string(),
  })
  .openapi('AuthUser');

export const authUserListSchema = z.array(authUserSchema).openapi('AuthUserList');

export const updateRoleRequestSchema = z
  .object({
    role: z.enum(['admin', 'user']),
  })
  .openapi('UpdateRoleRequest');