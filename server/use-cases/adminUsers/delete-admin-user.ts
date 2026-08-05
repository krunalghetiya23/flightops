import type { HttpRequest } from '../../middleware/make-callback.js';
import type { AdminUsersDb } from '../../data-access/adminUsers/adminUsers.db.js';

export function makeDeleteAdminUser(deps: { adminUsersDb: AdminUsersDb }) {
  return async function deleteAdminUser(req: HttpRequest) {
    const id = req.params['id'] as string;
    if (!id) {
      throw Object.assign(new Error('User id is required'), { statusCode: 400 });
    }

    const requestingUserId = req.user!.userId;
    if (id === requestingUserId) {
      throw Object.assign(new Error('Cannot delete your own account'), { statusCode: 403 });
    }

    const existing = await deps.adminUsersDb.findById(id);
    if (!existing) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    await deps.adminUsersDb.remove(id);

    return { statusCode: 200, body: { success: true, id } };
  };
}