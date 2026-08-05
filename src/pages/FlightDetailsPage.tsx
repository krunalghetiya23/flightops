// Dedicated flight details page
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plane } from 'lucide-react';
import { motion } from 'framer-motion';
import { FlightStatusBadge } from '../components/FlightStatusBadge';
import { Timeline } from '../components/Timeline';
import { EmptyState } from '../components/EmptyState';
import { useFlights } from '../hooks/useFlights';
import { usePreferences } from '../hooks/usePreferences';
import { formatDate } from '../utils/flightUtils';

export function FlightDetailsPage() {
  const { flightId } = useParams<{ flightId: string }>();
  const navigate = useNavigate();
  const { preferences } = usePreferences();
  const { getFlightById } = useFlights(preferences);

  const flight = flightId ? getFlightById(flightId) : undefined;

  if (!flight) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="Flight not found"
          description="This flight may have been removed or the link is invalid."
          action={{ label: 'Back to dashboard', onClick: () => navigate('/') }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground font-sans transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut', delay: 0.05 }}
        className="space-y-4"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-2">
              {flight.direction === 'departure' ? 'Departure' : 'Arrival'} &middot; {formatDate(flight.scheduledDeparture)}
            </p>
            <h1 className="font-display text-5xl text-foreground leading-tight">
              <span className="font-mono">{flight.flightNumber}</span>
            </h1>
            <p className="text-lg text-muted-foreground font-sans mt-1">{flight.airline}</p>
          </div>
          <div className="flex-shrink-0 mt-2">
            <FlightStatusBadge status={flight.status} />
          </div>
        </div>

        <hr className="border-border" />

        {/* Route */}
        <div className="flex items-center gap-6">
          <div>
            <p className="font-mono text-3xl font-semibold text-foreground">{flight.origin}</p>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">Origin</p>
          </div>
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1 border-t border-dashed border-border" />
            <Plane className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <div className="flex-1 border-t border-dashed border-border" />
          </div>
          <div className="text-right">
            <p className="font-mono text-3xl font-semibold text-foreground">{flight.destination}</p>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">Destination</p>
          </div>
        </div>
      </motion.div>

      {/* Details grid */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
        className="bg-card text-card-foreground rounded-sm border border-border p-8 grain"
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Gate</p>
            <p className="font-mono text-xl text-foreground">{flight.gate ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Terminal</p>
            <p className="font-mono text-xl text-foreground">{flight.terminal ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Delay</p>
            <p className={`font-mono text-xl ${flight.delayMinutes > 0 ? 'text-warning' : 'text-foreground'}`}>
              {flight.delayMinutes > 0 ? `+${flight.delayMinutes}m` : 'None'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">Aircraft</p>
            <p className="text-sm text-foreground font-sans">{flight.aircraftType ?? '—'}</p>
          </div>
        </div>
      </motion.div>

      {/* Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.15 }}
        className="space-y-4"
      >
        <h2 className="font-display text-2xl text-foreground">Timeline</h2>
        <hr className="border-border" />
        <Timeline flight={flight} />
      </motion.div>

      {/* Notes */}
      {flight.notes && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut', delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="font-display text-2xl text-foreground">Notes</h2>
          <hr className="border-border" />
          <p className="text-foreground font-sans leading-relaxed">{flight.notes}</p>
        </motion.div>
      )}

      {/* Last updated */}
      <p className="text-xs text-muted-foreground font-sans pb-8">
        Last updated {new Date(flight.lastUpdatedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  );
}