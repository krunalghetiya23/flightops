import type { HttpRequest } from '../../middleware/make-callback.js';
import type { PreferencesDb } from '../../data-access/preferences/preferences.db.js';

export function makeResetPreferences(deps: { preferencesDb: PreferencesDb }) {
  return async function resetPreferences(req: HttpRequest) {
    const userId = req.user!.userId;

    const row = await deps.preferencesDb.reset(userId);

    return {
      statusCode: 200,
      body: {
        defaultAirport: row.defaultAirport,
        defaultWindowHours: row.defaultWindowHours,
        defaultDirection: row.defaultDirection,
        tableDensity: row.tableDensity,
      },
    };
  };
}