// KPI summary cards row
import { motion } from 'framer-motion';
import { Plane, Clock, XCircle, TrendingUp } from 'lucide-react';
import type { Flight } from '../types/flights';
import { computeKpis } from '../utils/flightUtils';

interface KpiCardRowProps {
  flights: Flight[];
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export function KpiCardRow({ flights }: KpiCardRowProps) {
  const kpis = computeKpis(flights);

  const cards = [
    {
      label: 'Flights in window',
      value: String(kpis.total),
      sub: `${kpis.onTime} on time`,
      icon: Plane,
      accent: false,
    },
    {
      label: 'On-time rate',
      value: `${kpis.onTimePct}%`,
      sub: `${kpis.total > 0 ? kpis.onTime : 0} flights`,
      icon: TrendingUp,
      accent: kpis.onTimePct >= 80,
    },
    {
      label: 'Delayed',
      value: String(kpis.delayed),
      sub: kpis.avgDelay > 0 ? `avg ${kpis.avgDelay}m delay` : 'no avg delay',
      icon: Clock,
      accent: false,
    },
    {
      label: 'Cancelled',
      value: String(kpis.cancelled),
      sub: `${kpis.diverted} diverted`,
      icon: XCircle,
      accent: false,
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            variants={cardVariants}
            className="bg-card text-card-foreground rounded-sm shadow-xs border border-border p-6 grain"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-2">
                  {card.label}
                </p>
                <p className={`font-display text-3xl font-semibold ${card.accent ? 'text-primary' : 'text-foreground'}`}>
                  {card.value}
                </p>
                <p className="text-xs text-muted-foreground font-sans mt-1">{card.sub}</p>
              </div>
              <Icon className="h-5 w-5 text-muted-foreground/50 mt-1" aria-hidden="true" />
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}