import { usersDb } from '../../data-access/users.db.js';

export function makeGetMe() {
  return async function getMe(userId: string) {
    const row = await usersDb.findById(userId);
    if (!row) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }
    // Return safe subset — row is typed via Drizzle's $inferSelect, no manual mapping needed
    return { id: row.id, email: row.email, role: row.role, createdAt: row.createdAt };
  };
}

export const getMe = makeGetMe();
