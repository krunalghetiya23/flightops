import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { acquireBrokerToken } from './broker-token';

const BROKER = 'http://localhost:8082';
const APP_ORIGIN = 'http://localhost:5100';

let messageHandler: ((e: MessageEvent) => void) | null;
let popup: { closed: boolean; close: () => void };

function stubWindow() {
  messageHandler = null;
  popup = { closed: false, close: vi.fn() };
  vi.stubGlobal('window', {
    location: { origin: APP_ORIGIN },
    open: vi.fn(() => popup),
    addEventListener: vi.fn((type: string, h: (e: MessageEvent) => void) => {
      if (type === 'message') messageHandler = h;
    }),
    removeEventListener: vi.fn(),
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  stubWindow();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('acquireBrokerToken', () => {
  it('resolves via postMessage fast-path', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ status: 204, json: async () => ({}) })));
    const p = acquireBrokerToken({ brokerUrl: BROKER, tenant: 't1' });

    // Simulate the broker popup posting the token.
    messageHandler?.({ origin: BROKER, data: { type: 'oswald-oauth', token: 'FAST' } } as MessageEvent);

    await expect(p).resolves.toBe('FAST');
  });

  it('resolves via poll fallback when no message arrives', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ status: 200, json: async () => ({ token: 'POLL' }) })));
    const p = acquireBrokerToken({ brokerUrl: BROKER, tenant: 't1', pollIntervalMs: 1000 });
    // Attach the assertion handler before advancing timers so the settled
    // promise is never momentarily unhandled.
    const assertion = expect(p).resolves.toBe('POLL');

    await vi.advanceTimersByTimeAsync(1000);

    await assertion;
  });

  it('does NOT cancel when the popup handle reads closed from the start (sandboxed nodepod iframe) and resolves once the token is stored', async () => {
    // Regression for the nodepod sandbox: window.open escapes into a separate
    // tab, so the returned handle reports closed===true immediately, BEFORE the
    // broker callback stores the token. We must keep polling, not cancel.
    popup.closed = true; // dead-on-arrival handle, never observed open
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls += 1;
        // First poll(s): token not stored yet -> 204. Later: token ready -> 200.
        return calls >= 2
          ? { status: 200, json: async () => ({ token: 'LATE' }) }
          : { status: 204, json: async () => ({}) };
      }),
    );
    const p = acquireBrokerToken({ brokerUrl: BROKER, tenant: 't1', pollIntervalMs: 1000 });
    const assertion = expect(p).resolves.toBe('LATE');

    await vi.advanceTimersByTimeAsync(2000); // two poll ticks: 204 then 200

    await assertion;
  });

  it('rejects "Login was cancelled" only after the popup was observed open and then closed', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ status: 204, json: async () => ({}) })));
    const p = acquireBrokerToken({ brokerUrl: BROKER, tenant: 't1', pollIntervalMs: 100000 });
    const assertion = expect(p).rejects.toThrow('Login was cancelled');

    await vi.advanceTimersByTimeAsync(500); // closed-watch sees popup OPEN -> records it
    popup.closed = true; // genuine user close
    await vi.advanceTimersByTimeAsync(500); // now treated as a real cancel -> final poll (204) -> fail

    await assertion;
  });
});
