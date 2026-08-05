import { usersDb } from '../../data-access/users.db.js';
import { comparePassword, hashPassword } from '../../utils/hash.js';

export function makeChangePassword() {
  return async function changePassword(input: {
    email: string;
    currentPassword: string;
    newPassword: string;
  }) {
    const row = await usersDb.findByEmail(input.email);
    if (!row) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }

    const valid = await comparePassword(input.currentPassword, row.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }

    if (input.newPassword.length < 6) {
      throw Object.assign(new Error('Password must be at least 6 characters'), { statusCode: 400 });
    }

    const passwordHash = await hashPassword(input.newPassword);
    const updated = await usersDb.updatePassword(input.email, passwordHash, true);
    if (!updated) {
      throw Object.assign(new Error('Failed to update password'), { statusCode: 500 });
    }

    return { ok: true };
  };
}

export const changePassword = makeChangePassword();
