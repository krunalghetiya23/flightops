// Status badge component for flight statuses
import type { FlightStatus } from '../types/flights';

interface FlightStatusBadgeProps {
  status: FlightStatus;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<FlightStatus, { label: string; className: string }> = {
  on_time: {
    label: 'On Time',
    className: 'bg-success/15 text-success border border-success/30',
  },
  boarding: {
    label: 'Boarding',
    className: 'bg-primary/15 text-primary border border-primary/30',
  },
  delayed: {
    label: 'Delayed',
    className: 'bg-warning/15 text-warning border border-warning/30',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-destructive/15 text-destructive border border-destructive/30',
  },
  diverted: {
    label: 'Diverted',
    className: 'bg-info/15 text-info border border-info/30',
  },
};

export function FlightStatusBadge({ status, size = 'md' }: FlightStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center rounded-sm font-sans font-medium ${sizeClass} ${config.className}`}
      role="status"
      aria-label={`Status: ${config.label}`}
    >
      {config.label}
    </span>
  );
}