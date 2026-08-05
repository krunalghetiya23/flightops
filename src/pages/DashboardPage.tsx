// Main dashboard page with KPI cards, filter bar, flights table, and side panel
import { motion } from 'framer-motion';
import { TopBar } from '../components/TopBar';
import { KpiCardRow } from '../components/KpiCardRow';
import { FilterBar } from '../components/FilterBar';
import { FlightsTable } from '../components/FlightsTable';
import { SidePanel } from '../components/SidePanel';
import { useFlights } from '../hooks/useFlights';
import { usePreferences } from '../hooks/usePreferences';

export function DashboardPage() {
  const { preferences } = usePreferences();
  const {
    filteredFlights,
    filters,
    selectedFlightId,
    selectedFlight,
    setSelectedFlightId,
    updateFilters,
    toggleStatus,
    toggleSort,
    refresh,
  } = useFlights(preferences);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <TopBar
          filters={filters}
          onUpdate={updateFilters}
          onRefresh={refresh}
          flights={filteredFlights}
          totalCount={filteredFlights.length}
        />
      </motion.div>

      {/* Hairline separator */}
      <hr className="border-border" />

      {/* KPI cards */}
      <KpiCardRow flights={filteredFlights} />

      {/* Hairline separator */}
      <hr className="border-border" />

      {/* Filter bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
      >
        <FilterBar
          filters={filters}
          onUpdate={updateFilters}
          onToggleStatus={toggleStatus}
        />
      </motion.div>

      {/* Table + side panel */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.15 }}
        className="flex gap-6 items-start"
      >
        <div className="flex-1 min-w-0">
          <FlightsTable
            flights={filteredFlights}
            filters={filters}
            selectedFlightId={selectedFlightId}
            onSelectFlight={setSelectedFlightId}
            onToggleSort={toggleSort}
            density={preferences.tableDensity}
            onRefresh={refresh}
          />
          <p className="text-xs text-muted-foreground font-sans mt-3">
            Showing {filteredFlights.length} flights &middot; Click a row to preview &middot; Double-click for full details
          </p>
        </div>

        {/* Side panel (desktop) */}
        <div className="hidden lg:block">
          <SidePanel
            flight={selectedFlight}
            onClose={() => setSelectedFlightId(null)}
          />
        </div>
      </motion.div>

      {/* Mobile side panel (bottom sheet style) */}
      {selectedFlight && (
        <div className="lg:hidden border-t border-border pt-6">
          <SidePanel
            flight={selectedFlight}
            onClose={() => setSelectedFlightId(null)}
          />
        </div>
      )}
    </div>
  );
}