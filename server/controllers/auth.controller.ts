import type { HttpRequest, HttpResponse } from '../middleware/make-callback.js';
import { register } from '../use-cases/auth/register.js';
import { login } from '../use-cases/auth/login.js';
import { changePassword } from '../use-cases/auth/change-password.js';
import { getMe } from '../use-cases/auth/me.js';
import { verifyRefreshToken, generateAccessTokenFromPayload } from '../utils/jwt.js';
import { registerSchema, loginSchema, changePasswordSchema } from '../db/contract.js';

async function handleRegister(httpRequest: HttpRequest): Promise<HttpResponse> {
  const { email, password } = registerSchema.parse(httpRequest.body);
  const result = await register({ email, password });
  return { statusCode: 201, body: result };
}

async function handleLogin(httpRequest: HttpRequest): Promise<HttpResponse> {
  const { email, password } = loginSchema.parse(httpRequest.body);
  const result = await login({ email, password });
  return { statusCode: 200, body: result };
}

async function handleRefresh(httpRequest: HttpRequest): Promise<HttpResponse> {
  const { refreshToken } = httpRequest.body as Record<string, unknown>;
  if (!refreshToken || typeof refreshToken !== 'string') {
    return { statusCode: 400, body: { error: 'Refresh token is required' } };
  }
  const payload = await verifyRefreshToken(refreshToken);
  const accessToken = await generateAccessTokenFromPayload(payload);
  return { statusCode: 200, body: { accessToken } };
}

async function handleChangePassword(httpRequest: HttpRequest): Promise<HttpResponse> {
  const { email, currentPassword, newPassword } = changePasswordSchema.parse(httpRequest.body);
  await changePassword({ email, currentPassword, newPassword });
  return { statusCode: 200, body: { ok: true } };
}

async function handleGetMe(httpRequest: HttpRequest): Promise<HttpResponse> {
  const user = await getMe(httpRequest.user!.userId);
  return { statusCode: 200, body: { user } };
}

export const authController = Object.freeze({
  register: handleRegister,
  login: handleLogin,
  changePassword: handleChangePassword,
  refresh: handleRefresh,
  getMe: handleGetMe,
});
