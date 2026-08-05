import type { HttpRequest } from '../../middleware/make-callback.js';
import type { AdminUsersDb } from '../../data-access/adminUsers/adminUsers.db.js';

export function makeListAdminUsers(deps: { adminUsersDb: AdminUsersDb }) {
  return async function listAdminUsers(_req: HttpRequest) {
    const users = await deps.adminUsersDb.listAll();

    // Normalise createdAt to ISO string for the AuthUser contract shape
    const data = users.map((u) => ({
      ...u,
      createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : String(u.createdAt),
    }));

    return { statusCode: 200, body: data };
  };
}