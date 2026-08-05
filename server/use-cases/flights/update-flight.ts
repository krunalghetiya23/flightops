import type { HttpRequest } from '../../middleware/make-callback.js';
import type { FlightsDb } from '../../data-access/flights/flights.db.js';
import { insertFlightSchema } from '../../db/contract.js';

export function makeUpdateFlight(deps: { flightsDb: FlightsDb }) {
  return async function updateFlight(req: HttpRequest) {
    const id = req.params['id'] as string;

    // Verify the flight exists
    const existing = await deps.flightsDb.findById(id);
    if (!existing) {
      throw Object.assign(new Error('Flight not found'), { statusCode: 404 });
    }

    const data = insertFlightSchema.parse(req.body);
    const now = new Date().toISOString();

    const updated = await deps.flightsDb.update(id, {
      ...data,
      lastUpdatedAt: now,
    });

    if (!updated) {
      throw Object.assign(new Error('Flight not found'), { statusCode: 404 });
    }

    return { statusCode: 200, body: updated };
  };
}