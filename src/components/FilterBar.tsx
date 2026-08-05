// Filter controls for the flights table
import { Search, X } from 'lucide-react';
import type { FlightFilters, FlightStatus, FlightDirection } from '../types/flights';
import { ALL_AIRLINES } from '../data/mockFlights';

interface FilterBarProps {
  filters: FlightFilters;
  onUpdate: (updates: Partial<FlightFilters>) => void;
  onToggleStatus: (status: FlightStatus) => void;
}

const STATUS_OPTIONS: { value: FlightStatus; label: string }[] = [
  { value: 'on_time', label: 'On Time' },
  { value: 'boarding', label: 'Boarding' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'diverted', label: 'Diverted' },
];

const DIRECTION_OPTIONS: { value: FlightDirection; label: string }[] = [
  { value: 'both', label: 'All' },
  { value: 'departure', label: 'Departures' },
  { value: 'arrival', label: 'Arrivals' },
];

export function FilterBar({ filters, onUpdate, onToggleStatus }: FilterBarProps) {
  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.airline !== 'all' ||
    filters.statuses.length > 0 ||
    filters.direction !== 'both';

  function clearAll() {
    onUpdate({ query: '', airline: 'all', statuses: [], direction: 'both' });
  }

  return (
    <div className="space-y-4">
      {/* Row 1: Search + Direction + Airline */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search flight, airline, gate…"
            value={filters.query}
            onChange={(e) => onUpdate({ query: e.target.value })}
            className="input w-full pl-9 pr-4 py-2 text-sm font-sans"
            aria-label="Search flights"
          />
        </div>

        {/* Direction */}
        <div className="flex items-center gap-1 rounded-sm border border-border p-1 bg-card">
          {DIRECTION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onUpdate({ direction: opt.value })}
              className={`px-3 py-1.5 text-xs font-sans rounded-sm transition-colors ${
                filters.direction === opt.value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Airline */}
        <select
          value={filters.airline}
          onChange={(e) => onUpdate({ airline: e.target.value })}
          className="select text-sm font-sans py-2 pr-8"
          aria-label="Filter by airline"
        >
          <option value="all">All airlines</option>
          {ALL_AIRLINES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Row 2: Status chips + clear */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase tracking-widest text-muted-foreground font-sans">Status:</span>
        {STATUS_OPTIONS.map((opt) => {
          const active = filters.statuses.includes(opt.value);
          return (
            <button
              key={opt.value}
              onClick={() => onToggleStatus(opt.value)}
              className={`chip px-3 py-1 text-xs font-sans rounded-sm border transition-colors ${
                active
                  ? 'bg-foreground text-background border-foreground'
                  : 'bg-transparent text-muted-foreground border-border hover:border-foreground hover:text-foreground'
              }`}
              aria-pressed={active}
            >
              {opt.label}
            </button>
          );
        })}

        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-sans text-muted-foreground hover:text-foreground border border-border rounded-sm hover:bg-muted transition-colors"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}