import { adminDb } from '../../data-access/admin.db.js';

export async function listAllUsers(page: number, limit: number) {
  return adminDb.listAllUsers(page, limit);
}
