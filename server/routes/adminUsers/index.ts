import { Router } from 'express';
import { z } from 'zod';
import { makeExpressCallback } from '../../middleware/make-callback.js';
import { registry } from '../../openapi/registry.js';
import {
  authUserSchema,
  authUserListSchema,
  updateRoleRequestSchema,
  deleteResponseSchema,
  errorResponseSchema,
} from '../../db/contract.js';
import { makeAdminUsersDb } from '../../data-access/adminUsers/adminUsers.db.js';
import { makeListAdminUsers } from '../../use-cases/adminUsers/list-admin-users.js';
import { makeUpdateAdminUserRole } from '../../use-cases/adminUsers/update-admin-user-role.js';
import { makeDeleteAdminUser } from '../../use-cases/adminUsers/delete-admin-user.js';

export const adminUsersRouter = Router();

const adminUsersDb = makeAdminUsersDb();

const listAdminUsers = makeListAdminUsers({ adminUsersDb });
const updateAdminUserRole = makeUpdateAdminUserRole({ adminUsersDb });
const deleteAdminUser = makeDeleteAdminUser({ adminUsersDb });

// ─── GET /api/admin/users ─────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/admin/users',
  operationId: 'listAdminUsers',
  tags: ['adminUsers'],
  summary: 'List all users (admin only)',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'Array of all users',
      content: { 'application/json': { schema: authUserListSchema } },
    },
    401: {
      description: 'Not authenticated',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    403: {
      description: 'Insufficient permissions',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
adminUsersRouter.get('/users', makeExpressCallback(listAdminUsers));

// ─── PUT /api/admin/users/:id/role ────────────────────────────
registry.registerPath({
  method: 'put',
  path: '/api/admin/users/{id}/role',
  operationId: 'updateAdminUserRole',
  tags: ['adminUsers'],
  summary: 'Update a user\'s role (admin only)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({ id: z.string() }),
    body: { content: { 'application/json': { schema: updateRoleRequestSchema } } },
  },
  responses: {
    200: {
      description: 'Updated user',
      content: { 'application/json': { schema: authUserSchema } },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Not authenticated',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    403: {
      description: 'Insufficient permissions',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    404: {
      description: 'User not found',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
adminUsersRouter.put('/users/:id/role', makeExpressCallback(updateAdminUserRole));

// ─── DELETE /api/admin/users/:id ──────────────────────────────
registry.registerPath({
  method: 'delete',
  path: '/api/admin/users/{id}',
  operationId: 'deleteAdminUser',
  tags: ['adminUsers'],
  summary: 'Delete a user (admin only, cannot self-delete)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    200: {
      description: 'User deleted',
      content: { 'application/json': { schema: deleteResponseSchema } },
    },
    401: {
      description: 'Not authenticated',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    403: {
      description: 'Insufficient permissions or self-delete attempt',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    404: {
      description: 'User not found',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
adminUsersRouter.delete('/users/:id', makeExpressCallback(deleteAdminUser));