import type { HttpRequest } from '../../middleware/make-callback.js';
import type { PreferencesDb } from '../../data-access/preferences/preferences.db.js';
import { DEFAULT_PREFERENCES } from '../../data-access/preferences/preferences.db.js';

export function makeGetPreferences(deps: { preferencesDb: PreferencesDb }) {
  return async function getPreferences(req: HttpRequest) {
    const userId = req.user!.userId;

    const row = await deps.preferencesDb.findByUserId(userId);

    const prefs = row
      ? {
          defaultAirport: row.defaultAirport,
          defaultWindowHours: row.defaultWindowHours,
          defaultDirection: row.defaultDirection,
          tableDensity: row.tableDensity,
        }
      : { ...DEFAULT_PREFERENCES };

    return { statusCode: 200, body: prefs };
  };
}