// Side panel showing details for the selected flight
import { X, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FlightStatusBadge } from './FlightStatusBadge';
import { Timeline } from './Timeline';
import type { Flight } from '../types/flights';

interface SidePanelProps {
  flight: Flight | null;
  onClose: () => void;
}

export function SidePanel({ flight, onClose }: SidePanelProps) {
  return (
    <AnimatePresence>
      {flight && (
        <motion.aside
          key={flight.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-card text-card-foreground border-l border-border w-full lg:w-80 xl:w-96 flex-shrink-0 overflow-y-auto grain"
          aria-label="Flight details panel"
        >
          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-border">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">
                {flight.direction === 'departure' ? 'Departure' : 'Arrival'}
              </p>
              <h2 className="font-mono text-2xl font-semibold text-foreground">{flight.flightNumber}</h2>
              <p className="text-sm text-muted-foreground font-sans mt-0.5">{flight.airline}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/flight/${flight.id}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border hover:bg-muted transition-colors"
                aria-label="Open full flight details"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border hover:bg-muted transition-colors"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Status */}
            <div>
              <FlightStatusBadge status={flight.status} />
            </div>

            {/* Route */}
            <div className="flex items-center gap-3">
              <div className="text-center">
                <p className="font-mono text-xl font-semibold text-foreground">{flight.origin}</p>
                <p className="text-xs text-muted-foreground font-sans">Origin</p>
              </div>
              <div className="flex-1 border-t border-dashed border-border" />
              <div className="text-center">
                <p className="font-mono text-xl font-semibold text-foreground">{flight.destination}</p>
                <p className="text-xs text-muted-foreground font-sans">Destination</p>
              </div>
            </div>

            {/* Gate / Terminal / Aircraft */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Gate</p>
                <p className="font-mono text-sm text-foreground">{flight.gate ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Terminal</p>
                <p className="font-mono text-sm text-foreground">{flight.terminal ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Aircraft</p>
                <p className="text-xs text-foreground font-sans">{flight.aircraftType ?? '—'}</p>
              </div>
            </div>

            {/* Separator */}
            <hr className="border-border" />

            {/* Timeline */}
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-4">Timeline</p>
              <Timeline flight={flight} />
            </div>

            {/* Notes */}
            {flight.notes && (
              <>
                <hr className="border-border" />
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-2">Notes</p>
                  <p className="text-sm text-foreground font-sans leading-relaxed">{flight.notes}</p>
                </div>
              </>
            )}

            {/* Last updated */}
            <p className="text-xs text-muted-foreground font-sans">
              Updated {new Date(flight.lastUpdatedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}