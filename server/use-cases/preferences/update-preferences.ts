import type { HttpRequest } from '../../middleware/make-callback.js';
import type { PreferencesDb } from '../../data-access/preferences/preferences.db.js';
import { updateUserPreferencesSchema } from '../../db/contract.js';

export function makeUpdatePreferences(deps: { preferencesDb: PreferencesDb }) {
  return async function updatePreferences(req: HttpRequest) {
    const userId = req.user!.userId;

    const data = updateUserPreferencesSchema.parse(req.body);

    const row = await deps.preferencesDb.upsert(userId, data);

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