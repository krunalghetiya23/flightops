import { pgTable, text, boolean, timestamp } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';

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
  ...timestamps,
});
