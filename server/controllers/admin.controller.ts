import type { HttpRequest, HttpResponse } from '../middleware/make-callback.js';
import { listAllUsers } from '../use-cases/admin/list-users.js';
import { updateUser } from '../use-cases/admin/update-user.js';
import { deleteUser } from '../use-cases/admin/delete-user.js';
import { adminDb } from '../data-access/admin.db.js';

async function handleListUsers(httpRequest: HttpRequest): Promise<HttpResponse> {
  const page = Number(httpRequest.query.page) || 1;
  const limit = Number(httpRequest.query.limit) || 20;
  const users = await listAllUsers(page, limit);
  return { statusCode: 200, body: { users, page, limit } };
}

async function handleUpdateUser(httpRequest: HttpRequest): Promise<HttpResponse> {
  const id = httpRequest.params.id as string;
  const { role } = httpRequest.body as { role: string };
  if (role !== 'admin' && role !== 'user') {
    return { statusCode: 400, body: { error: 'role must be admin or user' } };
  }
  const user = await updateUser(id, role);
  return { statusCode: 200, body: { user } };
}

async function handleDeleteUser(httpRequest: HttpRequest): Promise<HttpResponse> {
  const id = httpRequest.params.id as string;
  const requestingUserId = httpRequest.user!.userId;
  await deleteUser(id, requestingUserId);
  return { statusCode: 200, body: { ok: true } };
}

async function handleGetStats(_httpRequest: HttpRequest): Promise<HttpResponse> {
  const stats = await adminDb.getStats();
  return { statusCode: 200, body: stats };
}

export const adminController = Object.freeze({
  listUsers: handleListUsers,
  updateUser: handleUpdateUser,
  deleteUser: handleDeleteUser,
  getStats: handleGetStats,
});
