// Flight data model and filter types
export type FlightStatus = 'on_time' | 'boarding' | 'delayed' | 'cancelled' | 'diverted';
export type FlightDirection = 'arrival' | 'departure' | 'both';
export type SortBy = 'departureTime' | 'arrivalTime' | 'delayMinutes' | 'flightNumber' | 'status';
export type SortDir = 'asc' | 'desc';
export type TableDensity = 'compact' | 'comfortable';

export interface Flight {
  id: string;
  flightNumber: string;
  airline: string;
  direction: 'arrival' | 'departure';
  origin: string;
  destination: string;
  scheduledDeparture: string;
  estimatedDeparture: string | null;
  actualDeparture: string | null;
  scheduledArrival: string;
  estimatedArrival: string | null;
  actualArrival: string | null;
  gate: string | null;
  terminal: string | null;
  status: FlightStatus;
  delayMinutes: number;
  aircraftType: string | null;
  notes: string | null;
  lastUpdatedAt: string;
}

export interface UserPreferences {
  defaultAirport: string;
  defaultWindowHours: number;
  defaultDirection: FlightDirection;
  tableDensity: TableDensity;
}

export interface FlightFilters {
  airport: string;
  windowStart: string;
  windowEnd: string;
  direction: FlightDirection;
  airline: string;
  query: string;
  statuses: FlightStatus[];
  sortBy: SortBy;
  sortDir: SortDir;
}