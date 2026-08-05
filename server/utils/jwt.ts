import { SignJWT, jwtVerify } from 'jose';
import { config } from '../config/index.js';
import type { User } from '../db/contract.js';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

const accessSecret = new TextEncoder().encode(config.jwtAccessSecret);
const refreshSecret = new TextEncoder().encode(config.jwtRefreshSecret);

export async function generateAccessToken(user: User): Promise<string> {
  const payload: TokenPayload = { userId: user.id, email: user.email, role: user.role };
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(config.jwtAccessExpiresIn)
    .sign(accessSecret);
}

export async function generateAccessTokenFromPayload(payload: TokenPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(config.jwtAccessExpiresIn)
    .sign(accessSecret);
}

export async function generateRefreshToken(user: User): Promise<string> {
  const payload: TokenPayload = { userId: user.id, email: user.email, role: user.role };
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(config.jwtRefreshExpiresIn)
    .sign(refreshSecret);
}

export async function verifyAccessToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, accessSecret);
  return payload as unknown as TokenPayload;
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, refreshSecret);
  return payload as unknown as TokenPayload;
}
