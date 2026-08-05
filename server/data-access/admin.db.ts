import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq, count, gte } from 'drizzle-orm';

const safeUserFields = {
  id: users.id,
  email: users.email,
  role: users.role,
  createdAt: users.createdAt,
};

export const adminDb = Object.freeze({
  async listAllUsers(page = 1, limit = 20) {
    return db.select(safeUserFields).from(users).limit(limit).offset((page - 1) * limit);
  },

  async updateUserRole(id: string, role: 'admin' | 'user') {
    const [updated] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning({ id: users.id, email: users.email, role: users.role, createdAt: users.createdAt });
    return updated;
  },

  async deleteUser(id: string) {
    await db.delete(users).where(eq(users.id, id));
  },

  async getStats() {
    const [{ total }] = await db.select({ total: count() }).from(users);
    const [{ admins }] = await db.select({ admins: count() }).from(users).where(eq(users.role, 'admin'));
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [{ newThisWeek }] = await db
      .select({ newThisWeek: count() })
      .from(users)
      .where(gte(users.createdAt, oneWeekAgo));
    return {
      totalUsers: total,
      adminCount: admins,
      userCount: total - admins,
      newThisWeek,
    };
  },
});
