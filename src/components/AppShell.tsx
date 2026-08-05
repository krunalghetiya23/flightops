// Top navigation + responsive layout wrapper
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plane, Settings, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AppShellProps {
  children: React.ReactNode;
}

const NAV_LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/settings', label: 'Settings' },
];

export function AppShell({ children }: AppShellProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="border-b border-border bg-card sticky top-0 z-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Brand */}
            <Link to="/" className="inline-flex items-center gap-2 text-foreground hover:text-primary transition-colors">
              <Plane className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="font-display text-lg font-semibold tracking-tight">FlightDeck</span>
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-sans hidden sm:inline">Dash</span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-sans transition-colors ${
                    location.pathname === link.to
                      ? 'text-primary border-b border-primary pb-0.5'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/settings"
                aria-label="Settings"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border hover:bg-muted transition-colors"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>

            {/* Mobile hamburger */}
            <button
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-sm border border-border hover:bg-muted transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="md:hidden border-t border-border bg-card"
            >
              <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-4 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2 rounded-sm text-sm font-sans transition-colors ${
                      location.pathname === link.to
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-xs text-muted-foreground font-sans">
            &copy; {new Date().getFullYear()} FlightDeck Dash &mdash; Operational data is simulated.
          </p>
        </div>
      </footer>
    </div>
  );
}