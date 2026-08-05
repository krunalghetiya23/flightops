import type { HttpRequest } from '../../middleware/make-callback.js';
import type { FlightsDb } from '../../data-access/flights/flights.db.js';
import { flightListQuerySchema } from '../../db/contract.js';

export function makeListFlights(deps: { flightsDb: FlightsDb }) {
  return async function listFlights(req: HttpRequest) {
    const filters = flightListQuerySchema.parse(req.query);

    const { rows, total, page, pageSize } = await deps.flightsDb.findAll({
      airport: filters.airport,
      direction: filters.direction,
      airline: filters.airline,
      status: filters.status,
      windowStart: filters.windowStart,
      windowEnd: filters.windowEnd,
      query: filters.query,
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
      page: filters.page,
      pageSize: filters.pageSize,
    });

    return {
      statusCode: 200,
      body: {
        data: rows,
        page,
        pageSize,
        total,
      },
    };
  };
}