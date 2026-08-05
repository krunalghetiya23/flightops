import { signBrokerEmailToken } from './broker-token.js';

const BROKER_URL = process.env['EMAIL_BROKER_URL'] || '';
const TENANT = process.env['VITE_BROKER_TENANT'] || '';

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Sends an email through the octiq platform broker (Resend). Configuration is
 * injected by the platform at generation time (EMAIL_BROKER_URL, VITE_BROKER_TENANT,
 * BROKER_JWT_SECRET). When unconfigured, this is a no-op + warning so app builds and
 * local runs never fail just because email wasn't set up.
 */
export async function sendEmail(input: SendEmailInput): Promise<void> {
  if (!BROKER_URL || !TENANT) {
    console.warn('[email] broker not configured (EMAIL_BROKER_URL / VITE_BROKER_TENANT unset); skipping send');
    return;
  }
  const token = await signBrokerEmailToken(TENANT);
  const res = await fetch(`${BROKER_URL}/api/v1/email/app/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'X-Tenant-Slug': TENANT,
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`email send failed (${res.status}): ${body}`);
  }
}
