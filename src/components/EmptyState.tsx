// Empty and loading state component
import { Plane } from 'lucide-react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-sm border border-border bg-muted">
        <Plane className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="font-display text-xl text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground font-sans max-w-xs">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-6 inline-flex items-center gap-2 bg-transparent text-foreground border border-border rounded-sm px-5 py-2 text-sm font-sans hover:bg-muted transition-colors"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
}