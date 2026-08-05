// Settings page for user preferences
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ModalConfirm } from '../components/ModalConfirm';
import { usePreferences } from '../hooks/usePreferences';
import { ALL_AIRPORTS } from '../data/mockFlights';
import type { FlightDirection, TableDensity } from '../types/flights';

export function SettingsPage() {
  const { preferences, updatePreferences, resetPreferences } = usePreferences();
  const [showConfirm, setShowConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleReset() {
    resetPreferences();
    setShowConfirm(false);
  }

  const WINDOW_OPTIONS = [
    { value: 2, label: '2 hours' },
    { value: 4, label: '4 hours' },
    { value: 6, label: '6 hours' },
    { value: 12, label: '12 hours' },
    { value: 24, label: '24 hours' },
  ];

  const DIRECTION_OPTIONS: { value: FlightDirection; label: string }[] = [
    { value: 'both', label: 'All flights' },
    { value: 'departure', label: 'Departures only' },
    { value: 'arrival', label: 'Arrivals only' },
  ];

  const DENSITY_OPTIONS: { value: TableDensity; label: string; desc: string }[] = [
    { value: 'comfortable', label: 'Comfortable', desc: 'More breathing room between rows' },
    { value: 'compact', label: 'Compact', desc: 'Tighter rows, more data visible' },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-2">Preferences</p>
        <h1 className="font-display text-4xl text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground font-sans mt-2">
          Saved automatically to your browser.
        </p>
      </motion.div>

      <hr className="border-border" />

      {/* Settings sections */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
        className="space-y-8"
      >
        {/* Default airport */}
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-xl text-foreground">Default airport</h2>
            <p className="text-sm text-muted-foreground font-sans mt-0.5">
              The airport shown when you open the dashboard.
            </p>
          </div>
          <div className="field">
            <label htmlFor="default-airport" className="label">Airport code</label>
            <select
              id="default-airport"
              value={preferences.defaultAirport}
              onChange={(e) => updatePreferences({ defaultAirport: e.target.value })}
              className="select w-full font-mono"
            >
              {ALL_AIRPORTS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>

        <hr className="border-border" />

        {/* Time window */}
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-xl text-foreground">Default time window</h2>
            <p className="text-sm text-muted-foreground font-sans mt-0.5">
              How many hours ahead to show flights by default.
            </p>
          </div>
          <div className="field">
            <label htmlFor="window-hours" className="label">Window</label>
            <select
              id="window-hours"
              value={preferences.defaultWindowHours}
              onChange={(e) => updatePreferences({ defaultWindowHours: Number(e.target.value) })}
              className="select w-full"
            >
              {WINDOW_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <hr className="border-border" />

        {/* Default direction */}
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-xl text-foreground">Default direction</h2>
            <p className="text-sm text-muted-foreground font-sans mt-0.5">
              Which flights to show by default.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {DIRECTION_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center gap-3 p-4 rounded-sm border cursor-pointer transition-colors ${
                  preferences.defaultDirection === opt.value
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-muted'
                }`}
              >
                <input
                  type="radio"
                  name="direction"
                  value={opt.value}
                  checked={preferences.defaultDirection === opt.value}
                  onChange={() => updatePreferences({ defaultDirection: opt.value })}
                  className="radio"
                />
                <span className="text-sm font-sans text-foreground">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <hr className="border-border" />

        {/* Table density */}
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-xl text-foreground">Table density</h2>
            <p className="text-sm text-muted-foreground font-sans mt-0.5">
              Controls row height in the flights table.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {DENSITY_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className={`flex items-start gap-3 p-4 rounded-sm border cursor-pointer transition-colors ${
                  preferences.tableDensity === opt.value
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-muted'
                }`}
              >
                <input
                  type="radio"
                  name="density"
                  value={opt.value}
                  checked={preferences.tableDensity === opt.value}
                  onChange={() => updatePreferences({ tableDensity: opt.value })}
                  className="radio mt-0.5"
                />
                <div>
                  <p className="text-sm font-sans text-foreground font-medium">{opt.label}</p>
                  <p className="text-xs text-muted-foreground font-sans">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <hr className="border-border" />

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowConfirm(true)}
            className="bg-transparent text-destructive border border-destructive/40 rounded-sm px-5 py-2 text-sm font-sans hover:bg-destructive/10 transition-colors"
          >
            Reset to defaults
          </button>

          <button
            onClick={handleSave}
            className="bg-primary text-primary-foreground rounded-sm px-5 py-2 text-sm font-sans hover:bg-primary/90 transition-colors"
          >
            {saved ? 'Saved!' : 'Save preferences'}
          </button>
        </div>
      </motion.div>

      {/* Confirm modal */}
      <ModalConfirm
        isOpen={showConfirm}
        title="Reset preferences"
        description="This will restore all settings to their default values. This cannot be undone."
        confirmLabel="Reset"
        cancelLabel="Keep current"
        onConfirm={handleReset}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}