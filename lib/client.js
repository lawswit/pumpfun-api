// Tiny client for https://memecoinapi.com — zero dependencies, Node 18+.
export const API = (process.env.MEMECOINAPI_URL || 'https://api.memecoinapi.com').replace(/\/$/, '');
export const KEY_URL = 'https://memecoinapi.com/keys';

export class MemecoinApiError extends Error {
  constructor(message, status, code) { super(message); this.name = 'MemecoinApiError'; this.status = status; this.code = code; }
}

// Backoff wait that stops as soon as the caller aborts, so an aborted
// request is never retried after the delay.
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, Math.max(0, ms));
    const onAbort = () => { clearTimeout(timer); reject(signal.reason); };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

// Honour Retry-After (seconds or HTTP-date), else exponential backoff.
function retryDelay(res, attempt, baseDelayMs) {
  const header = res?.headers?.get?.('retry-after');
  if (header) {
    const seconds = Number(header);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const at = Date.parse(header);
    if (!Number.isNaN(at)) return Math.max(0, at - Date.now());
  }
  return baseDelayMs * 2 ** attempt;
}

/** Call one memecoinapi.com endpoint and return its `data`. */
export async function call(path, { key = process.env.MEMECOINAPI_KEY, query, body, timeoutMs = 30000, signal, retry, baseDelayMs = 250 } = {}) {
  if (!key) throw new MemecoinApiError(`No API key. Make one at ${KEY_URL}, then: export MEMECOINAPI_KEY=c2a_...`, 401, 'missing_api_key');
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
  const qs = q.toString();
  const method = body ? 'POST' : 'GET';
  // Retry is opt-in and GET-only: POSTs are never replayed. `retry: true` = 2 retries.
  const retries = method === 'GET' && retry ? (retry === true ? 2 : Math.max(0, Math.floor(retry) || 0)) : 0;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(API + path + (qs ? '?' + qs : ''), {
        method,
        headers: { authorization: `Bearer ${key}`, accept: 'application/json', 'user-agent': 'memecoinapi-oss', ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs),
      });
      let json = null;
      try { json = await res.json(); } catch { /* not JSON */ }
      if (!res.ok) {
        const error = new MemecoinApiError(json?.error?.message || `HTTP ${res.status}`, res.status, json?.error?.code);
        // Only 429/5xx are transient; other 4xx fail immediately.
        if (attempt < retries && (res.status === 429 || res.status >= 500)) { await sleep(retryDelay(res, attempt, baseDelayMs), signal); continue; }
        throw error;
      }
      return json?.data;
    } catch (error) {
      if (error instanceof MemecoinApiError) throw error;
      // Network errors retry; aborted/timed-out requests never do.
      if (attempt >= retries || signal?.aborted || error?.name === 'AbortError' || error?.name === 'TimeoutError') throw error;
      await sleep(baseDelayMs * 2 ** attempt, signal);
    }
  }
}

/** Path segment for an address, checked so a typo fails before it costs a call. */
export function addr(s, what = 'address') {
  if (typeof s !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) throw new MemecoinApiError(`That doesn't look like a Solana ${what}: ${s}`, 400, 'bad_address');
  return encodeURIComponent(s);
}
