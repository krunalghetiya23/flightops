import { eq, and, or, like, gte, lte, desc, asc, sql, type SQL } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { flights } from '../../db/schema.js';

type InsertFlight = Omit<typeof flights.$inferInsert, 'id' | 'createdAt' | 'updatedAt'>;
type FlightStatus = typeof flights.status.enumValues[number];
type FlightDirection = typeof flights.direction.enumValues[number];

export type FilterDirection = 'arrival' | 'departure' | 'both';
export type SortBy = 'scheduledDeparture' | 'scheduledArrival' | 'flightNumber' | 'airline' | 'status';
export type SortDir = 'asc' | 'desc';

export interface FlightFilters {
  airport?: string;
  direction?: FilterDirection;
  airline?: string;
  status?: FlightStatus;
  windowStart?: string;
  windowEnd?: string;
  query?: string;
  sortBy?: SortBy;
  sortDir?: SortDir;
  page?: number;
  pageSize?: number;
}

export function makeFlightsDb() {
  return Object.freeze({
    async findById(id: string) {
      const [flight] = await db.select().from(flights).where(eq(flights.id, id));
      return flight ?? null;
    },

    async findAll(filters: FlightFilters) {
      const conditions: SQL[] = [];

      // Direction filter
      if (filters.direction && filters.direction !== 'both') {
        conditions.push(eq(flights.direction, filters.direction as FlightDirection));
      }

      // Airline filter
      if (filters.airline) {
        conditions.push(like(flights.airline, `%${filters.airline}%`));
      }

      // Status filter
      if (filters.status) {
        conditions.push(eq(flights.status, filters.status));
      }

      // Airport filter — matches origin or destination
      if (filters.airport) {
        const airportExpr = or(
          like(flights.origin, `%${filters.airport}%`),
          like(flights.destination, `%${filters.airport}%`),
        );
        if (airportExpr) conditions.push(airportExpr);
      }

      // Time window filter on scheduledDeparture
      if (filters.windowStart) {
        conditions.push(gte(flights.scheduledDeparture, filters.windowStart));
      }
      if (filters.windowEnd) {
        conditions.push(lte(flights.scheduledDeparture, filters.windowEnd));
      }

      // Free-text search across flightNumber, airline, origin, destination
      if (filters.query) {
        const q = `%${filters.query}%`;
        const searchExpr = or(
          like(flights.flightNumber, q),
          like(flights.airline, q),
          like(flights.origin, q),
          like(flights.destination, q),
        );
        if (searchExpr) conditions.push(searchExpr);
      }

      const page = filters.page ?? 1;
      const pageSize = filters.pageSize ?? 20;
      const offset = (page - 1) * pageSize;

      // Build order-by
      const sortDir = filters.sortDir ?? 'asc';
      const sortFn = sortDir === 'desc' ? desc : asc;

      let orderByCol;
      switch (filters.sortBy) {
        case 'scheduledArrival':
          orderByCol = sortFn(flights.scheduledArrival);
          break;
        case 'flightNumber':
          orderByCol = sortFn(flights.flightNumber);
          break;
        case 'airline':
          orderByCol = sortFn(flights.airline);
          break;
        case 'status':
          orderByCol = sortFn(flights.status);
          break;
        case 'scheduledDeparture':
        default:
          orderByCol = sortFn(flights.scheduledDeparture);
          break;
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const [rows, countResult] = await Promise.all([
        db
          .select()
          .from(flights)
          .where(whereClause)
          .orderBy(orderByCol)
          .limit(pageSize)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(flights)
          .where(whereClause),
      ]);

      const total = Number(countResult[0]?.count ?? 0);

      return { rows, total, page, pageSize };
    },

    async insert(data: InsertFlight) {
      const [flight] = await db.insert(flights).values(data).returning();
      return flight;
    },

    async update(id: string, data: Partial<InsertFlight>) {
      const [flight] = await db
        .update(flights)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(flights.id, id))
        .returning();
      return flight ?? null;
    },

    async remove(id: string) {
      await db.delete(flights).where(eq(flights.id, id));
    },
  });
}

export type FlightsDb = ReturnType<typeof makeFlightsDb>;