import { usersDb } from '../../data-access/users.db.js';
import { hashPassword } from '../../utils/hash.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';

export function makeRegister() {
  return async function register(input: { email: string; password: string }) {
    const existing = await usersDb.findByEmail(input.email);
    if (existing) {
      throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
    }

    const passwordHash = await hashPassword(input.password);
    const row = await usersDb.insert({ email: input.email, passwordHash });

    // row is already typed via Drizzle's $inferSelect — no manual mapping needed
    const accessToken = await generateAccessToken(row);
    const refreshToken = await generateRefreshToken(row);

    return { user: { id: row.id, email: row.email, role: row.role }, accessToken, refreshToken };
  };
}

export const register = makeRegister();
