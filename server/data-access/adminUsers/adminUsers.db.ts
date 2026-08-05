import { eq, desc } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';

// Safe user projection — never expose passwordHash
const safeFields = {
  id: users.id,
  googleId: users.googleId,
  email: users.email,
  name: users.name,
  avatarUrl: users.avatarUrl,
  role: users.role,
  createdAt: users.createdAt,
};

type UserRole = typeof users.role.enumValues[number];

export function makeAdminUsersDb() {
  return Object.freeze({
    async listAll() {
      return db.select(safeFields).from(users).orderBy(desc(users.createdAt));
    },

    async updateRole(id: string, role: UserRole) {
      const [updated] = await db
        .update(users)
        .set({ role, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning({
          id: users.id,
          googleId: users.googleId,
          email: users.email,
          name: users.name,
          avatarUrl: users.avatarUrl,
          role: users.role,
          createdAt: users.createdAt,
        });
      return updated ?? null;
    },

    async remove(id: string) {
      await db.delete(users).where(eq(users.id, id));
    },

    async findById(id: string) {
      const [row] = await db.select(safeFields).from(users).where(eq(users.id, id));
      return row ?? null;
    },
  });
}

export type AdminUsersDb = ReturnType<typeof makeAdminUsersDb>;
export const adminUsersDb = makeAdminUsersDb();