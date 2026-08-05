// Utility functions for flight data processing and CSV export
import { format, parseISO, differenceInMinutes } from 'date-fns';
import type { Flight, FlightFilters, FlightStatus, SortBy } from '../types/flights';

export function formatTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return format(parseISO(iso), 'HH:mm');
  } catch {
    return '—';
  }
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return format(parseISO(iso), 'MMM d, HH:mm');
  } catch {
    return '—';
  }
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  try {
    return format(parseISO(iso), 'MMM d, yyyy');
  } catch {
    return '—';
  }
}

export function getDelayLabel(minutes: number): string {
  if (minutes <= 0) return 'On time';
  if (minutes < 60) return `+${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `+${h}h ${m}m` : `+${h}h`;
}

export function getTimeDelta(scheduled: string | null, actual: string | null): number | null {
  if (!scheduled || !actual) return null;
  try {
    return differenceInMinutes(parseISO(actual), parseISO(scheduled));
  } catch {
    return null;
  }
}

const STATUS_SEVERITY: Record<FlightStatus, number> = {
  on_time: 0,
  boarding: 1,
  delayed: 2,
  diverted: 3,
  cancelled: 4,
};

export function applyFilters(flights: Flight[], filters: FlightFilters): Flight[] {
  let result = [...flights];

  // Direction filter
  if (filters.direction !== 'both') {
    result = result.filter((f) => f.direction === filters.direction);
  }

  // Airline filter
  if (filters.airline && filters.airline !== 'all') {
    result = result.filter((f) => f.airline === filters.airline);
  }

  // Status filter
  if (filters.statuses.length > 0) {
    result = result.filter((f) => filters.statuses.includes(f.status));
  }

  // Text search
  if (filters.query.trim()) {
    const q = filters.query.trim().toLowerCase();
    result = result.filter(
      (f) =>
        f.flightNumber.toLowerCase().includes(q) ||
        f.airline.toLowerCase().includes(q) ||
        f.origin.toLowerCase().includes(q) ||
        f.destination.toLowerCase().includes(q) ||
        (f.gate ?? '').toLowerCase().includes(q)
    );
  }

  // Time window filter
  if (filters.windowStart) {
    const start = new Date(filters.windowStart).getTime();
    result = result.filter((f) => {
      const t = new Date(f.scheduledDeparture).getTime();
      return t >= start;
    });
  }
  if (filters.windowEnd) {
    const end = new Date(filters.windowEnd).getTime();
    result = result.filter((f) => {
      const t = new Date(f.scheduledDeparture).getTime();
      return t <= end;
    });
  }

  // Sort
  result.sort((a, b) => {
    let cmp = 0;
    const sortBy: SortBy = filters.sortBy;
    if (sortBy === 'departureTime') {
      cmp = new Date(a.scheduledDeparture).getTime() - new Date(b.scheduledDeparture).getTime();
    } else if (sortBy === 'arrivalTime') {
      cmp = new Date(a.scheduledArrival).getTime() - new Date(b.scheduledArrival).getTime();
    } else if (sortBy === 'delayMinutes') {
      cmp = a.delayMinutes - b.delayMinutes;
    } else if (sortBy === 'flightNumber') {
      cmp = a.flightNumber.localeCompare(b.flightNumber);
    } else if (sortBy === 'status') {
      cmp = STATUS_SEVERITY[a.status] - STATUS_SEVERITY[b.status];
    }
    return filters.sortDir === 'asc' ? cmp : -cmp;
  });

  return result;
}

export function computeKpis(flights: Flight[]) {
  const total = flights.length;
  const onTime = flights.filter((f) => f.status === 'on_time' || f.status === 'boarding').length;
  const delayed = flights.filter((f) => f.status === 'delayed').length;
  const cancelled = flights.filter((f) => f.status === 'cancelled').length;
  const diverted = flights.filter((f) => f.status === 'diverted').length;
  const delayedFlights = flights.filter((f) => f.delayMinutes > 0);
  const avgDelay =
    delayedFlights.length > 0
      ? Math.round(delayedFlights.reduce((sum, f) => sum + f.delayMinutes, 0) / delayedFlights.length)
      : 0;
  const onTimePct = total > 0 ? Math.round((onTime / total) * 100) : 0;

  return { total, onTime, delayed, cancelled, diverted, avgDelay, onTimePct };
}

export function exportToCsv(flights: Flight[]): void {
  const headers = [
    'Flight',
    'Airline',
    'Direction',
    'Origin',
    'Destination',
    'Sched. Dep.',
    'Est. Dep.',
    'Actual Dep.',
    'Sched. Arr.',
    'Est. Arr.',
    'Actual Arr.',
    'Gate',
    'Terminal',
    'Status',
    'Delay (min)',
    'Aircraft',
    'Notes',
  ];

  const rows = flights.map((f) => [
    f.flightNumber,
    f.airline,
    f.direction,
    f.origin,
    f.destination,
    formatDateTime(f.scheduledDeparture),
    formatDateTime(f.estimatedDeparture),
    formatDateTime(f.actualDeparture),
    formatDateTime(f.scheduledArrival),
    formatDateTime(f.estimatedArrival),
    formatDateTime(f.actualArrival),
    f.gate ?? '',
    f.terminal ?? '',
    f.status,
    String(f.delayMinutes),
    f.aircraftType ?? '',
    f.notes ?? '',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `flights-${format(new Date(), 'yyyy-MM-dd-HHmm')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}