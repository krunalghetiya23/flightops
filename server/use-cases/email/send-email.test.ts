import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ORIGINAL = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL };
  vi.restoreAllMocks();
  vi.resetModules();
});
beforeEach(() => {
  vi.resetModules();
});

describe('sendEmail', () => {
  it('signs a Bearer JWT and POSTs to the broker app-send endpoint', async () => {
    process.env['EMAIL_BROKER_URL'] = 'http://broker:8082';
    process.env['VITE_BROKER_TENANT'] = 'acme';
    process.env['BROKER_JWT_SECRET'] = 'secret';
    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, text: async () => '' }));
    vi.stubGlobal('fetch', fetchMock);

    const { sendEmail } = await import('./send-email.js');
    await sendEmail({ to: 'u@example.com', subject: 'Hi', html: '<p>hi</p>' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, opts] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://broker:8082/api/v1/email/app/send');
    const headers = opts.headers as Record<string, string>;
    expect(headers['X-Tenant-Slug']).toBe('acme');
    expect(headers['Authorization']).toMatch(/^Bearer .+\..+\..+$/); // JWT shape
  });

  it('is a no-op when broker env is unset', async () => {
    delete process.env['EMAIL_BROKER_URL'];
    delete process.env['VITE_BROKER_TENANT'];
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { sendEmail } = await import('./send-email.js');
    await sendEmail({ to: 'u@example.com', subject: 'Hi', html: 'x' });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
  });
});
