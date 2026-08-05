// Hook for managing user preferences in localStorage
import { useState, useEffect } from 'react';
import { getItem, setItem } from '../services/localStorage';
import type { UserPreferences } from '../types/flights';

const DEFAULT_PREFS: UserPreferences = {
  defaultAirport: 'JFK',
  defaultWindowHours: 6,
  defaultDirection: 'both',
  tableDensity: 'comfortable',
};

export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const stored = getItem<UserPreferences>('userPreferences');
    return stored ?? DEFAULT_PREFS;
  });

  useEffect(() => {
    setItem<UserPreferences>('userPreferences', preferences);
  }, [preferences]);

  function updatePreferences(updates: Partial<UserPreferences>) {
    setPreferences((prev) => ({ ...prev, ...updates }));
  }

  function resetPreferences() {
    setPreferences(DEFAULT_PREFS);
  }

  return { preferences, updatePreferences, resetPreferences };
}