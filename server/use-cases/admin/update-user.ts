import { adminDb } from '../../data-access/admin.db.js';

export async function updateUser(id: string, role: 'admin' | 'user') {
  const updated = await adminDb.updateUserRole(id, role);
  if (!updated) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }
  return updated;
}
