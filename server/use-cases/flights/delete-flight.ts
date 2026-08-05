import type { HttpRequest } from '../../middleware/make-callback.js';
import type { FlightsDb } from '../../data-access/flights/flights.db.js';

export function makeDeleteFlight(deps: { flightsDb: FlightsDb }) {
  return async function deleteFlight(req: HttpRequest) {
    const id = req.params['id'] as string;

    const existing = await deps.flightsDb.findById(id);
    if (!existing) {
      throw Object.assign(new Error('Flight not found'), { statusCode: 404 });
    }

    await deps.flightsDb.remove(id);

    return {
      statusCode: 200,
      body: { success: true, id },
    };
  };
}