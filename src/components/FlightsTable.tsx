// Main sortable flights table with row selection
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlightStatusBadge } from './FlightStatusBadge';
import { EmptyState } from './EmptyState';
import { formatTime, getDelayLabel } from '../utils/flightUtils';
import type { Flight, FlightFilters, TableDensity } from '../types/flights';

interface FlightsTableProps {
  flights: Flight[];
  filters: FlightFilters;
  selectedFlightId: string | null;
  onSelectFlight: (id: string | null) => void;
  onToggleSort: (sortBy: FlightFilters['sortBy']) => void;
  density: TableDensity;
  onRefresh: () => void;
}

type SortableCol = FlightFilters['sortBy'];

const COLUMNS: { key: SortableCol | null; label: string; className: string; mobileHide?: boolean }[] = [
  { key: 'flightNumber', label: 'Flight', className: 'w-28' },
  { key: null, label: 'Route', className: 'min-w-32' },
  { key: 'departureTime', label: 'Dep.', className: 'w-20', mobileHide: false },
  { key: 'arrivalTime', label: 'Arr.', className: 'w-20', mobileHide: true },
  { key: null, label: 'Gate', className: 'w-16', mobileHide: true },
  { key: 'status', label: 'Status', className: 'w-28' },
  { key: 'delayMinutes', label: 'Delay', className: 'w-16', mobileHide: true },
];

export function FlightsTable({
  flights,
  filters,
  selectedFlightId,
  onSelectFlight,
  onToggleSort,
  density,
  onRefresh,
}: FlightsTableProps) {
  const navigate = useNavigate();
  const tbodyRef = useRef<HTMLTableSectionElement>(null);

  const rowPy = density === 'compact' ? 'py-2' : 'py-3';

  function handleRowKeyDown(e: React.KeyboardEvent<HTMLTableRowElement>, flight: Flight) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectFlight(flight.id === selectedFlightId ? null : flight.id);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const rows = tbodyRef.current?.querySelectorAll('tr');
      if (rows) {
        const idx = Array.from(rows).indexOf(e.currentTarget);
        (rows[idx + 1] as HTMLElement)?.focus();
      }
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const rows = tbodyRef.current?.querySelectorAll('tr');
      if (rows) {
        const idx = Array.from(rows).indexOf(e.currentTarget);
        (rows[idx - 1] as HTMLElement)?.focus();
      }
    }
  }

  function SortIcon({ col }: { col: SortableCol }) {
    if (filters.sortBy !== col) return <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />;
    return filters.sortDir === 'asc'
      ? <ArrowUp className="h-3 w-3 text-primary" aria-hidden="true" />
      : <ArrowDown className="h-3 w-3 text-primary" aria-hidden="true" />;
  }

  if (flights.length === 0) {
    return (
      <EmptyState
        title="No flights found"
        description="Try adjusting your filters or time window to see more results."
        action={{ label: 'Refresh data', onClick: onRefresh }}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-sm border border-border">
      <table className="table table-hover w-full text-sm font-sans" aria-label="Flights table">
        <thead className="sticky top-0 z-10 bg-card border-b border-border">
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.label}
                className={`${col.className} ${col.mobileHide ? 'hidden md:table-cell' : ''} px-4 py-3 text-left`}
              >
                {col.key ? (
                  <button
                    onClick={() => onToggleSort(col.key as SortableCol)}
                    className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Sort by ${col.label}`}
                  >
                    {col.label}
                    <SortIcon col={col.key} />
                  </button>
                ) : (
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">{col.label}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={tbodyRef}>
          <AnimatePresence mode="popLayout">
            {flights.map((flight) => {
              const isSelected = flight.id === selectedFlightId;
              return (
                <motion.tr
                  key={flight.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  tabIndex={0}
                  role="row"
                  aria-selected={isSelected}
                  onClick={() => onSelectFlight(flight.id === selectedFlightId ? null : flight.id)}
                  onDoubleClick={() => navigate(`/flight/${flight.id}`)}
                  onKeyDown={(e) => handleRowKeyDown(e, flight)}
                  className={`cursor-pointer border-b border-border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset ${
                    isSelected ? 'bg-primary/8' : 'hover:bg-muted/50'
                  }`}
                >
                  {/* Flight number */}
                  <td className="px-4 py-0">
                    <div className={`${rowPy} flex flex-col`}>
                      <span className="font-mono text-sm font-semibold text-foreground">{flight.flightNumber}</span>
                      <span className="text-xs text-muted-foreground truncate max-w-24">{flight.airline}</span>
                    </div>
                  </td>

                  {/* Route */}
                  <td className="px-4 py-0">
                    <div className={`${rowPy} flex items-center gap-1.5`}>
                      <span className="font-mono text-xs text-foreground">{flight.origin}</span>
                      <span className="text-muted-foreground text-xs">→</span>
                      <span className="font-mono text-xs text-foreground">{flight.destination}</span>
                    </div>
                  </td>

                  {/* Departure */}
                  <td className="px-4 py-0">
                    <div className={`${rowPy}`}>
                      <span className="font-mono text-sm text-foreground">{formatTime(flight.scheduledDeparture)}</span>
                      {flight.estimatedDeparture && flight.estimatedDeparture !== flight.scheduledDeparture && (
                        <span className="block font-mono text-xs text-warning">{formatTime(flight.estimatedDeparture)}</span>
                      )}
                    </div>
                  </td>

                  {/* Arrival */}
                  <td className="hidden md:table-cell px-4 py-0">
                    <div className={`${rowPy}`}>
                      <span className="font-mono text-sm text-foreground">{formatTime(flight.scheduledArrival)}</span>
                      {flight.estimatedArrival && flight.estimatedArrival !== flight.scheduledArrival && (
                        <span className="block font-mono text-xs text-warning">{formatTime(flight.estimatedArrival)}</span>
                      )}
                    </div>
                  </td>

                  {/* Gate */}
                  <td className="hidden md:table-cell px-4 py-0">
                    <div className={`${rowPy}`}>
                      <span className="font-mono text-sm text-foreground">{flight.gate ?? '—'}</span>
                      {flight.terminal && (
                        <span className="block text-xs text-muted-foreground">T{flight.terminal}</span>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-0">
                    <div className={`${rowPy}`}>
                      <FlightStatusBadge status={flight.status} size="sm" />
                    </div>
                  </td>

                  {/* Delay */}
                  <td className="hidden md:table-cell px-4 py-0">
                    <div className={`${rowPy}`}>
                      <span className={`font-mono text-xs ${flight.delayMinutes > 0 ? 'text-warning' : 'text-muted-foreground'}`}>
                        {getDelayLabel(flight.delayMinutes)}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}