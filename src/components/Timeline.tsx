// Vertical timeline of scheduled vs estimated vs actual times
import { CheckCircle, Circle, AlertCircle } from 'lucide-react';
import { formatDateTime, getTimeDelta } from '../utils/flightUtils';
import type { Flight } from '../types/flights';

interface TimelineProps {
  flight: Flight;
}

interface TimelineEvent {
  label: string;
  scheduled: string | null;
  estimated: string | null;
  actual: string | null;
  type: 'departure' | 'arrival';
}

export function Timeline({ flight }: TimelineProps) {
  const events: TimelineEvent[] = [
    {
      label: 'Departure',
      scheduled: flight.scheduledDeparture,
      estimated: flight.estimatedDeparture,
      actual: flight.actualDeparture,
      type: 'departure',
    },
    {
      label: 'Arrival',
      scheduled: flight.scheduledArrival,
      estimated: flight.estimatedArrival,
      actual: flight.actualArrival,
      type: 'arrival',
    },
  ];

  return (
    <div className="space-y-0">
      {events.map((event, idx) => {
        const delta = getTimeDelta(event.scheduled, event.actual ?? event.estimated);
        const isLate = delta !== null && delta > 0;
        const isEarly = delta !== null && delta < 0;
        const isDone = event.actual !== null;

        return (
          <div key={event.type} className="relative flex gap-4">
            {/* Connector line */}
            <div className="flex flex-col items-center">
              <div className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border ${
                isDone
                  ? 'bg-success/20 border-success/40'
                  : isLate
                  ? 'bg-warning/20 border-warning/40'
                  : 'bg-muted border-border'
              }`}>
                {isDone ? (
                  <CheckCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                ) : isLate ? (
                  <AlertCircle className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                )}
              </div>
              {idx < events.length - 1 && (
                <div className="w-px flex-1 bg-border my-1" style={{ minHeight: '2rem' }} />
              )}
            </div>

            {/* Content */}
            <div className="pb-6 flex-1">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">
                {event.label}
              </p>
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm text-foreground">
                    {formatDateTime(event.scheduled)}
                  </span>
                  <span className="text-xs text-muted-foreground font-sans">scheduled</span>
                </div>
                {event.estimated && event.estimated !== event.scheduled && (
                  <div className="flex items-baseline gap-3">
                    <span className={`font-mono text-sm ${isLate ? 'text-warning' : isEarly ? 'text-success' : 'text-foreground'}`}>
                      {formatDateTime(event.estimated)}
                    </span>
                    <span className="text-xs text-muted-foreground font-sans">estimated</span>
                    {delta !== null && delta !== 0 && (
                      <span className={`text-xs font-mono ${isLate ? 'text-warning' : 'text-success'}`}>
                        {isLate ? `+${delta}m` : `${delta}m`}
                      </span>
                    )}
                  </div>
                )}
                {event.actual && (
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm text-success">
                      {formatDateTime(event.actual)}
                    </span>
                    <span className="text-xs text-muted-foreground font-sans">actual</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}