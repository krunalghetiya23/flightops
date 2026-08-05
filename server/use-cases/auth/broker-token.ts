import { jwtVerify } from 'jose';

// Read the broker secret straight from the environment so this owned file does NOT
// depend on a snippet merge into server/config/index.ts (which the LLM may regenerate).
const brokerSecret = new TextEncoder().encode(process.env['BROKER_JWT_SECRET'] || 'dev-broker-secret');

export interface BrokerClaims {
  sub: string;
  email: string;
  name?: string;
  tenant?: string;
}

export async function verifyBrokerToken(token: string): Promise<BrokerClaims> {
  const { payload } = await jwtVerify(token, brokerSecret);
  const p = payload as Record<string, unknown>;
  return {
    sub: String(p['sub'] ?? ''),
    email: String(p['email'] ?? ''),
    name: p['name'] ? String(p['name']) : undefined,
    tenant: p['tenant'] ? String(p['tenant']) : undefined,
  };
}
