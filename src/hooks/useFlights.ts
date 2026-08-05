// Hook for managing flight data and filters
import { useState, useMemo, useCallback } from 'react';
import { generateMockFlights } from '../data/mockFlights';
import { applyFilters } from '../utils/flightUtils';
import type { Flight, FlightFilters, FlightStatus, UserPreferences } from '../types/flights';

function buildDefaultFilters(prefs: UserPreferences): FlightFilters {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + prefs.defaultWindowHours * 60 * 60 * 1000);
  return {
    airport: prefs.defaultAirport,
    windowStart: now.toISOString(),
    windowEnd: windowEnd.toISOString(),
    direction: prefs.defaultDirection,
    airline: 'all',
    query: '',
    statuses: [],
    sortBy: 'departureTime',
    sortDir: 'asc',
  };
}

export function useFlights(preferences: UserPreferences) {
  const [allFlights, setAllFlights] = useState<Flight[]>(() =>
    generateMockFlights(preferences.defaultAirport, 60)
  );
  const [filters, setFilters] = useState<FlightFilters>(() => buildDefaultFilters(preferences));
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>(null);

  const filteredFlights = useMemo(() => applyFilters(allFlights, filters), [allFlights, filters]);

  const selectedFlight = useMemo(
    () => allFlights.find((f) => f.id === selectedFlightId) ?? null,
    [allFlights, selectedFlightId]
  );

  const refresh = useCallback(() => {
    setAllFlights(generateMockFlights(filters.airport, 60));
    setSelectedFlightId(null);
  }, [filters.airport]);

  function updateFilters(updates: Partial<FlightFilters>) {
    setFilters((prev) => ({ ...prev, ...updates }));
  }

  function toggleStatus(status: FlightStatus) {
    setFilters((prev) => {
      const has = prev.statuses.includes(status);
      return {
        ...prev,
        statuses: has ? prev.statuses.filter((s) => s !== status) : [...prev.statuses, status],
      };
    });
  }

  function toggleSort(sortBy: FlightFilters['sortBy']) {
    setFilters((prev) => ({
      ...prev,
      sortBy,
      sortDir: prev.sortBy === sortBy && prev.sortDir === 'asc' ? 'desc' : 'asc',
    }));
  }

  function getFlightById(id: string): Flight | undefined {
    return allFlights.find((f) => f.id === id);
  }

  return {
    allFlights,
    filteredFlights,
    filters,
    selectedFlightId,
    selectedFlight,
    setSelectedFlightId,
    updateFilters,
    toggleStatus,
    toggleSort,
    refresh,
    getFlightById,
  };
}