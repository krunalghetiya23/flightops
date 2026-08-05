import { Router } from 'express';
import { makeExpressCallback } from '../middleware/make-callback.js';
import { adminController } from '../controllers/admin.controller.js';

export const adminRouter = Router();

/**
 * @openapi
 * /api/admin/users:
 *   get:
 *     tags: [admin]
 *     summary: List all users (paginated)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated user list
 */
adminRouter.get('/users', makeExpressCallback(adminController.listUsers));

/**
 * @openapi
 * /api/admin/users/{id}:
 *   patch:
 *     tags: [admin]
 *     summary: Update user role
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role: { type: string, enum: [admin, user] }
 *     responses:
 *       200:
 *         description: Updated user
 */
adminRouter.patch('/users/:id', makeExpressCallback(adminController.updateUser));

/**
 * @openapi
 * /api/admin/users/{id}:
 *   delete:
 *     tags: [admin]
 *     summary: Delete user (cannot self-delete)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: '{ ok: true }'
 *       403:
 *         description: Cannot delete own account
 */
adminRouter.delete('/users/:id', makeExpressCallback(adminController.deleteUser));

/**
 * @openapi
 * /api/admin/stats:
 *   get:
 *     tags: [admin]
 *     summary: Platform statistics
 *     responses:
 *       200:
 *         description: 'Stats: totalUsers, adminCount, userCount, newThisWeek'
 */
adminRouter.get('/stats', makeExpressCallback(adminController.getStats));
