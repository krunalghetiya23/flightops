// Confirmation modal for destructive actions
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

interface ModalConfirmProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ModalConfirm({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ModalConfirmProps) {
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-foreground/20"
            onClick={onCancel}
            aria-hidden="true"
          />
          <motion.div
            key="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-card text-card-foreground rounded-sm shadow-xl border border-border p-8 grain"
          >
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-sm bg-destructive/10 border border-destructive/20">
                <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />
              </div>
              <div>
                <h2 id="modal-title" className="font-display text-lg text-foreground mb-1">{title}</h2>
                <p className="text-sm text-muted-foreground font-sans">{description}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={onCancel}
                className="bg-transparent text-foreground border border-border rounded-sm px-5 py-2 text-sm font-sans hover:bg-muted transition-colors"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className="bg-destructive text-destructive-foreground border border-destructive rounded-sm px-5 py-2 text-sm font-sans hover:bg-destructive/90 transition-colors"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}