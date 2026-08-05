import { Router } from 'express';
import { z } from 'zod';
import { makeExpressCallback } from '../../middleware/make-callback.js';
import { authMiddleware } from '../../middleware/auth.js';
import { registry } from '../../openapi/registry.js';
import {
  flightSchema,
  flightListResponseSchema,
  insertFlightSchema,
  flightListQuerySchema,
  deleteResponseSchema,
  errorResponseSchema,
} from '../../db/contract.js';
import { makeFlightsDb } from '../../data-access/flights/flights.db.js';
import { makeListFlights } from '../../use-cases/flights/list-flights.js';
import { makeGetFlight } from '../../use-cases/flights/get-flight.js';
import { makeCreateFlight } from '../../use-cases/flights/create-flight.js';
import { makeUpdateFlight } from '../../use-cases/flights/update-flight.js';
import { makeDeleteFlight } from '../../use-cases/flights/delete-flight.js';

export const flightsRouter = Router();

const flightsDb = makeFlightsDb();

const listFlights = makeListFlights({ flightsDb });
const getFlight = makeGetFlight({ flightsDb });
const createFlight = makeCreateFlight({ flightsDb });
const updateFlight = makeUpdateFlight({ flightsDb });
const deleteFlight = makeDeleteFlight({ flightsDb });

// ─── GET /api/flights ─────────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/flights',
  operationId: 'listFlights',
  tags: ['flights'],
  summary: 'List flights with optional filters',
  request: {
    query: flightListQuerySchema,
  },
  responses: {
    200: {
      description: 'Paginated list of flights',
      content: { 'application/json': { schema: flightListResponseSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
flightsRouter.get('/', authMiddleware, makeExpressCallback(listFlights));

// ─── GET /api/flights/:id ─────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/flights/{id}',
  operationId: 'getFlight',
  tags: ['flights'],
  summary: 'Get a single flight by ID',
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    200: {
      description: 'Flight record',
      content: { 'application/json': { schema: flightSchema } },
    },
    404: {
      description: 'Flight not found',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
flightsRouter.get('/:id', authMiddleware, makeExpressCallback(getFlight));

// ─── POST /api/flights ────────────────────────────────────────
registry.registerPath({
  method: 'post',
  path: '/api/flights',
  operationId: 'createFlight',
  tags: ['flights'],
  summary: 'Create a new flight',
  request: {
    body: {
      content: { 'application/json': { schema: insertFlightSchema } },
    },
  },
  responses: {
    201: {
      description: 'Created flight',
      content: { 'application/json': { schema: flightSchema } },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
flightsRouter.post('/', authMiddleware, makeExpressCallback(createFlight));

// ─── PUT /api/flights/:id ─────────────────────────────────────
registry.registerPath({
  method: 'put',
  path: '/api/flights/{id}',
  operationId: 'updateFlight',
  tags: ['flights'],
  summary: 'Update an existing flight',
  request: {
    params: z.object({ id: z.string() }),
    body: {
      content: { 'application/json': { schema: insertFlightSchema } },
    },
  },
  responses: {
    200: {
      description: 'Updated flight',
      content: { 'application/json': { schema: flightSchema } },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    404: {
      description: 'Flight not found',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
flightsRouter.put('/:id', authMiddleware, makeExpressCallback(updateFlight));

// ─── DELETE /api/flights/:id ──────────────────────────────────
registry.registerPath({
  method: 'delete',
  path: '/api/flights/{id}',
  operationId: 'deleteFlight',
  tags: ['flights'],
  summary: 'Delete a flight',
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    200: {
      description: 'Deletion confirmation',
      content: { 'application/json': { schema: deleteResponseSchema } },
    },
    404: {
      description: 'Flight not found',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});
flightsRouter.delete('/:id', authMiddleware, makeExpressCallback(deleteFlight));