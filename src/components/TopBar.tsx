// Header with airport selector and quick actions
import { RefreshCw, Download } from 'lucide-react';
import { ALL_AIRPORTS } from '../data/mockFlights';
import type { FlightFilters } from '../types/flights';
import { exportToCsv } from '../utils/flightUtils';
import type { Flight } from '../types/flights';

interface TopBarProps {
  filters: FlightFilters;
  onUpdate: (updates: Partial<FlightFilters>) => void;
  onRefresh: () => void;
  flights: Flight[];
  totalCount: number;
}

export function TopBar({ filters, onUpdate, onRefresh, flights, totalCount }: TopBarProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-4xl text-foreground leading-tight">
          Flight <span className="ink-underline">Schedule</span>
        </h1>
        <p className="text-sm text-muted-foreground font-sans mt-1">
          {totalCount} flights &middot; {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Airport selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="airport-select" className="text-xs uppercase tracking-widest text-muted-foreground font-sans whitespace-nowrap">
            Airport
          </label>
          <select
            id="airport-select"
            value={filters.airport}
            onChange={(e) => onUpdate({ airport: e.target.value })}
            className="select text-sm font-mono py-2 pr-8"
            aria-label="Select airport"
          >
            {ALL_AIRPORTS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        {/* Refresh */}
        <button
          onClick={onRefresh}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border hover:bg-muted transition-colors"
          aria-label="Refresh flight data"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Export */}
        <button
          onClick={() => exportToCsv(flights)}
          className="inline-flex items-center gap-2 bg-transparent text-foreground border border-border rounded-sm px-4 py-2 text-sm font-sans hover:bg-muted transition-colors"
          aria-label="Export to CSV"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </div>
  );
}