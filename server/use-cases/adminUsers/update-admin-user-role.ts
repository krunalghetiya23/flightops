import type { HttpRequest } from '../../middleware/make-callback.js';
import type { AdminUsersDb } from '../../data-access/adminUsers/adminUsers.db.js';
import { updateRoleRequestSchema } from '../../db/contract.js';

export function makeUpdateAdminUserRole(deps: { adminUsersDb: AdminUsersDb }) {
  return async function updateAdminUserRole(req: HttpRequest) {
    const id = req.params['id'] as string;
    if (!id) {
      throw Object.assign(new Error('User id is required'), { statusCode: 400 });
    }

    const { role } = updateRoleRequestSchema.parse(req.body);

    const updated = await deps.adminUsersDb.updateRole(id, role);
    if (!updated) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    const result = {
      ...updated,
      createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString() : String(updated.createdAt),
    };

    return { statusCode: 200, body: result };
  };
}