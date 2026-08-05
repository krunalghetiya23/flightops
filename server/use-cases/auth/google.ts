import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';
import { hashPassword } from '../../utils/hash.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';
import { verifyBrokerToken } from './broker-token.js';

// Self-contained upsert via stable scaffold primitives — does NOT depend on a snippet
// method merged into server/data-access/users.db.ts (the LLM regenerates that file).
async function upsertOAuthUser(email: string) {
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) return existing;
  const { randomUUID } = await import('node:crypto');
  const passwordHash = await hashPassword(randomUUID());
  const [created] = await db.insert(users).values({ email, passwordHash, role: 'user' }).returning();
  return created;
}

export function makeGoogleLogin() {
  return async function googleLogin(input: { token: string }) {
    const claims = await verifyBrokerToken(input.token);
    if (!claims.email) {
      throw Object.assign(new Error('Broker token missing email'), { statusCode: 401 });
    }
    const row = await upsertOAuthUser(claims.email);
    const accessToken = await generateAccessToken(row);
    const refreshToken = await generateRefreshToken(row);
    return { user: { id: row.id, email: row.email, role: row.role }, accessToken, refreshToken };
  };
}

export const googleLogin = makeGoogleLogin();
