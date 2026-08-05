import { SignJWT } from 'jose';

// Read the broker secret straight from the environment so this owned file does NOT
// depend on a snippet merge into server/config (which the LLM may regenerate).
const brokerSecret = new TextEncoder().encode(process.env['BROKER_JWT_SECRET'] || 'dev-broker-secret');

/**
 * Mints a short-lived (60s) HS256 token the email broker verifies against this
 * app's per-tenant signing secret. The `tenant` claim must match X-Tenant-Slug.
 */
export async function signBrokerEmailToken(tenant: string): Promise<string> {
  return new SignJWT({ tenant })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('60s')
    .sign(brokerSecret);
}
