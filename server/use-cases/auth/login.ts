import { usersDb } from '../../data-access/users.db.js';
import { comparePassword } from '../../utils/hash.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';

export function makeLogin() {
  return async function login(input: { email: string; password: string }) {
    const row = await usersDb.findByEmail(input.email);
    if (!row) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }

    const valid = await comparePassword(input.password, row.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }

    if (row.mustChangePassword) {
      throw Object.assign(new Error('Password change required before sign-in'), {
        statusCode: 403,
        code: 'password_change_required',
      });
    }

    const accessToken = await generateAccessToken(row);
    const refreshToken = await generateRefreshToken(row);

    return { user: { id: row.id, email: row.email, role: row.role }, accessToken, refreshToken };
  };
}

export const login = makeLogin();
