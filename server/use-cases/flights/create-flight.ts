import type { HttpRequest } from '../../middleware/make-callback.js';
import type { FlightsDb } from '../../data-access/flights/flights.db.js';
import { insertFlightSchema } from '../../db/contract.js';

export function makeCreateFlight(deps: { flightsDb: FlightsDb }) {
  return async function createFlight(req: HttpRequest) {
    const data = insertFlightSchema.parse(req.body);

    const now = new Date().toISOString();
    const flight = await deps.flightsDb.insert({
      ...data,
      createdBy: req.user!.userId,
      lastUpdatedAt: now,
    });

    return { statusCode: 201, body: flight };
  };
}