import { pgTable, text, boolean, timestamp, integer } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

// Inlined from columns.helpers to keep schema.ts free of relative `.js` imports —
// drizzle-kit's schema loader cannot resolve `./columns.helpers.js` → silent
// `drizzle-kit generate` failure → empty migrations → "users table does not exist".
const timestamps = {
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
};

export const users = pgTable('users', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['admin', 'user'] }).notNull().default('user'),
  mustChangePassword: boolean('must_change_password').notNull().default(false),
  // OAuth / profile fields (nullable for password-based accounts)
  googleId: text('google_id'),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  ...timestamps,
});

// ─── Flights ──────────────────────────────────────────────────
export const flights = pgTable('flights', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  flightNumber: text('flight_number').notNull(),
  airline: text('airline').notNull(),
  direction: text('direction', { enum: ['arrival', 'departure'] }).notNull(),
  origin: text('origin').notNull(),
  destination: text('destination').notNull(),
  scheduledDeparture: text('scheduled_departure').notNull(),
  estimatedDeparture: text('estimated_departure'),
  actualDeparture: text('actual_departure'),
  scheduledArrival: text('scheduled_arrival').notNull(),
  estimatedArrival: text('estimated_arrival'),
  actualArrival: text('actual_arrival'),
  gate: text('gate'),
  terminal: text('terminal'),
  status: text('status', {
    enum: ['on_time', 'boarding', 'delayed', 'cancelled', 'diverted', 'landed'],
  }).notNull().default('on_time'),
  delayMinutes: integer('delay_minutes').notNull().default(0),
  aircraftType: text('aircraft_type'),
  notes: text('notes'),
  createdBy: text('created_by').notNull(),
  lastUpdatedAt: text('last_updated_at').notNull(),
  ...timestamps,
});

// ─── User Preferences ─────────────────────────────────────────
export const userPreferences = pgTable('user_preferences', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  userId: text('user_id').notNull().unique().references((): AnyPgColumn => users.id),
  defaultAirport: text('default_airport').notNull().default(''),
  defaultWindowHours: integer('default_window_hours').notNull().default(12),
  defaultDirection: text('default_direction', {
    enum: ['arrival', 'departure', 'both'],
  }).notNull().default('both'),
  tableDensity: text('table_density', {
    enum: ['compact', 'comfortable'],
  }).notNull().default('comfortable'),
  ...timestamps,
});