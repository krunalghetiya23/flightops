import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';

export function makeUsersDb() {
  async function findByEmail(email: string) {
    const [result] = await db.select().from(users).where(eq(users.email, email));
    return result ?? null;
  }

  async function findById(id: string) {
    const [result] = await db.select().from(users).where(eq(users.id, id));
    return result ?? null;
  }

  async function insert(data: { email: string; passwordHash: string; role?: 'admin' | 'user' }) {
    const [result] = await db.insert(users).values({
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role ?? 'user',
    }).returning();
    return result;
  }

  async function updatePassword(email: string, passwordHash: string, clearMustChange = true) {
    const [result] = await db
      .update(users)
      .set({
        passwordHash,
        ...(clearMustChange ? { mustChangePassword: false } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.email, email))
      .returning();
    return result ?? null;
  }

  return Object.freeze({ findByEmail, findById, insert, updatePassword });
}

export const usersDb = makeUsersDb();
