import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { userPreferences } from '../../db/schema.js';

type InsertPreference = Omit<typeof userPreferences.$inferInsert, 'id' | 'createdAt' | 'updatedAt'>;
type UpdatePreference = Partial<Omit<InsertPreference, 'userId'>>;

// Default values that match the schema defaults — used for reset
export const DEFAULT_PREFERENCES = {
  defaultAirport: '',
  defaultWindowHours: 12,
  defaultDirection: 'both' as const,
  tableDensity: 'comfortable' as const,
};

export function makePreferencesDb() {
  return Object.freeze({
    async findByUserId(userId: string) {
      const [row] = await db
        .select()
        .from(userPreferences)
        .where(eq(userPreferences.userId, userId));
      return row ?? null;
    },

    async upsert(userId: string, data: UpdatePreference) {
      const existing = await this.findByUserId(userId);

      if (existing) {
        const [updated] = await db
          .update(userPreferences)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(userPreferences.userId, userId))
          .returning();
        return updated!;
      }

      const [created] = await db
        .insert(userPreferences)
        .values({ userId, ...DEFAULT_PREFERENCES, ...data })
        .returning();
      return created!;
    },

    async reset(userId: string) {
      return this.upsert(userId, DEFAULT_PREFERENCES);
    },
  });
}

export type PreferencesDb = ReturnType<typeof makePreferencesDb>;
export const preferencesDb = makePreferencesDb();