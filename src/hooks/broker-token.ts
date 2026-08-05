export interface AcquireBrokerTokenOptions {
  brokerUrl: string;
  tenant: string;
  origin?: string;
  pollIntervalMs?: number;
  timeoutMs?: number;
}

/**
 * Acquires a JWT from the octiq OAuth broker after a Google sign-in.
 *
 * Two delivery channels race:
 *  - fast path: the broker popup posts the token via window.opener.postMessage
 *    (works in a normal browser, where the opener link is intact);
 *  - fallback: the broker stores the token under a one-time request_id and this
 *    function polls GET /api/v1/auth/social/result for it (works inside the
 *    sandboxed nodepod preview iframe, where window.opener is severed).
 *
 * On popup close it does ONE final poll before treating it as a cancellation,
 * so a successful login is never reported as "Login was cancelled".
 */
export function acquireBrokerToken(opts: AcquireBrokerTokenOptions): Promise<string> {
  const { brokerUrl, tenant } = opts;
  const origin = opts.origin ?? window.location.origin;
  const pollIntervalMs = opts.pollIntervalMs ?? 1000;
  const timeoutMs = opts.timeoutMs ?? 120000;
  const requestId =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const brokerOrigin = new URL(brokerUrl).origin;

  const loginUrl =
    `${brokerUrl}/api/v1/auth/social/google` +
    `?tenant=${encodeURIComponent(tenant)}` +
    `&origin=${encodeURIComponent(origin)}` +
    `&request_id=${encodeURIComponent(requestId)}`;
  const resultUrl =
    `${brokerUrl}/api/v1/auth/social/result` +
    `?tenant=${encodeURIComponent(tenant)}` +
    `&request_id=${encodeURIComponent(requestId)}`;

  const popup = window.open(loginUrl, 'oswald-google-oauth', 'width=480,height=640');

  return new Promise<string>((resolve, reject) => {
    let settled = false;
    let pollInFlight = false;
    // Whether we ever observed the popup actually open. In a sandboxed iframe
    // (e.g. the nodepod preview) window.open escapes into a separate tab and the
    // returned handle reports closed===true from the start — so popup.closed is
    // only a trustworthy "user cancelled" signal once we've seen it open.
    let sawOpen = false;

    async function pollOnce(): Promise<string | null> {
      if (pollInFlight) return null;
      pollInFlight = true;
      try {
        const res = await fetch(resultUrl, { credentials: 'omit' });
        if (res.status === 200) {
          const body = (await res.json()) as { token?: string };
          if (body?.token) return body.token;
        }
        return null;
      } catch {
        return null;
      } finally {
        pollInFlight = false;
      }
    }

    function onMessage(e: MessageEvent) {
      if (e.origin !== brokerOrigin) return;
      const data = e.data as { type?: string; token?: string } | null;
      if (!data || data.type !== 'oswald-oauth' || !data.token) return;
      finish(data.token);
    }

    const pollTimer = setInterval(() => {
      void pollOnce().then((t) => {
        if (t) finish(t);
      });
    }, pollIntervalMs);

    const closedTimer = setInterval(() => {
      // No handle at all (popup blocked / sandbox returned null): untrackable,
      // rely on polling + timeout, never treat as a cancellation.
      if (!popup) return;
      if (!popup.closed) {
        sawOpen = true;
        return;
      }
      // Handle reads closed but we never saw it open -> it's an untrackable
      // escaped popup (nodepod sandbox). Keep polling; do NOT cancel.
      if (!sawOpen) return;
      // Genuinely closed after having been open -> real user cancel. One final
      // poll (the token may have just landed), then give up.
      void pollOnce().then((t) => {
        if (t) finish(t);
        else fail(new Error('Login was cancelled'));
      });
    }, 500);

    const timeoutTimer = setTimeout(() => {
      fail(new Error('Login timed out'));
    }, timeoutMs);

    function cleanup() {
      clearInterval(pollTimer);
      clearInterval(closedTimer);
      clearTimeout(timeoutTimer);
      window.removeEventListener('message', onMessage);
    }
    function finish(token: string) {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(token);
    }
    function fail(err: Error) {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    }

    window.addEventListener('message', onMessage);
  });
}
