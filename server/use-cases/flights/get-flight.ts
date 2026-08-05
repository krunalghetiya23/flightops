import type { HttpRequest } from '../../middleware/make-callback.js';
import type { FlightsDb } from '../../data-access/flights/flights.db.js';

export function makeGetFlight(deps: { flightsDb: FlightsDb }) {
  return async function getFlight(req: HttpRequest) {
    const id = req.params['id'] as string;

    const flight = await deps.flightsDb.findById(id);
    if (!flight) {
      throw Object.assign(new Error('Flight not found'), { statusCode: 404 });
    }

    return { statusCode: 200, body: flight };
  };
}