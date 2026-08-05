import { adminDb } from '../../data-access/admin.db.js';

export async function deleteUser(id: string, requestingUserId: string) {
  if (id === requestingUserId) {
    throw Object.assign(new Error('Cannot delete your own account'), { statusCode: 403 });
  }
  await adminDb.deleteUser(id);
}
