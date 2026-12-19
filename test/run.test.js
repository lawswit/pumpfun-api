import { test, assert, calls, reset } from './harness.js';
import { pump } from '../index.js';

test('has the pump.fun calls', () => { for (const f of ['launches', 'graduating', 'graduated', 'curveProgress', 'firstBuyers', 'bundles', 'coinCreator', 'creatorTrades', 'holdersTop', 'safety']) assert.equal(typeof pump[f], 'function', f); });
test('launches', async () => { reset(); const d = await pump.launches({ limit: 3 }); assert.ok(d.launches.length); assert.match(calls[0].url, /\/v1\/memecoin\/launches\?limit=3$/); });
test('bad mint fails before a request', async () => { reset(); assert.throws(() => pump.curveProgress('nope'), /doesn't look like/); assert.equal(calls.length, 0); });
test('padLaunches accepts a launchpad slug', async () => { reset(); await pump.padLaunches('pumpfun'); assert.match(calls[0].url, /\/v1\/memecoin\/pads\/pumpfun\/launches$/); });
test('padStats accepts a launchpad slug', async () => { reset(); await pump.padStats('letsbonk'); assert.match(calls[0].url, /\/v1\/memecoin\/pads\/letsbonk\/stats$/); });
test('bad pad fails before a request', async () => { reset(); assert.throws(() => pump.padLaunches(''), /doesn't look like a launchpad/); assert.throws(() => pump.padStats('../etc'), /doesn't look like a launchpad/); assert.equal(calls.length, 0); });
test('bad wallet fails before a request', async () => { reset(); assert.throws(() => pump.creator('nope'), /doesn't look like/); assert.equal(calls.length, 0); });
test('null options does not throw', async () => { reset(); const d = await pump.launches(null); assert.ok(d.launches.length); assert.match(calls[0].url, /\/v1\/memecoin\/launches$/); await pump.firstBuyers('So11111111111111111111111111111111111111112', null); assert.match(calls[1].url, /\/v1\/memecoin\/token\/So11111111111111111111111111111111111111112\/first-buyers$/); });
test('launches honours timeoutMs', async () => { reset(); await assert.rejects(() => pump.launches({ limit: 99, timeoutMs: 1 }), /timed out|TimeoutError|aborted/i); });
test('launches honours signal', async () => { reset(); const c = new AbortController(); c.abort(new Error('user-aborted')); await assert.rejects(() => pump.launches({ signal: c.signal }), /user-aborted/); });
test('stream onError/onClose and reconnect re-subscribes', async () => {
  const { stream } = await import('../index.js');
  const instances = [];
  class MockWS { constructor(url) { this.url = url; this.sent = []; instances.push(this); } send(s) { this.sent.push(s); } close() { this.onclose?.({ code: 1006 }); } }
  let errs = 0, closes = 0;
  const ws = stream({ key: 'k', WebSocketImpl: MockWS, onError: () => errs++, onClose: () => closes++, reconnect: true, maxReconnectMs: 1 });
  ws.onopen();
  assert.deepEqual(JSON.parse(ws.sent[0]), { subscribe: 'launches' });
  ws.onerror(new Error('x'));
  ws.onclose({ code: 1006 });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(errs, 1); assert.equal(closes, 1);
  assert.equal(instances.length, 2);
  instances[1].onopen();
  assert.deepEqual(JSON.parse(instances[1].sent[0]), { subscribe: 'launches' });
  instances[1].close();
});

// Retry tests stub fetch directly (offline) and always restore the harness stub.
const jsonRes = (status, data, headers) => new Response(JSON.stringify(data), { status, headers });
async function withFetch(handler, fn) {
  const orig = globalThis.fetch;
  let n = 0;
  globalThis.fetch = async (...a) => handler(++n, ...a);
  try { return await fn(() => n); } finally { globalThis.fetch = orig; }
}

test('GET retries on 429 then succeeds', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch((n) => n < 3 ? jsonRes(429, { error: { message: 'slow down' } }, { 'retry-after': '0' }) : jsonRes(200, { data: { ok: true } }), async (count) => {
    assert.deepEqual(await call('/v1/memecoin/launches', { retry: 2, baseDelayMs: 1 }), { ok: true });
    assert.equal(count(), 3);
  });
});
test('GET retries on 5xx with backoff, forwarded through ep()', async () => {
  await withFetch((n) => n === 1 ? jsonRes(503, { error: { message: 'down' } }) : jsonRes(200, { data: { launches: [1] } }), async (count) => {
    const d = await pump.launches({ retry: true, baseDelayMs: 1 });
    assert.equal(d.launches.length, 1);
    assert.equal(count(), 2);
  });
});
test('GET retries on network error', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch((n) => { if (n === 1) throw new TypeError('fetch failed'); return jsonRes(200, { data: { ok: true } }); }, async (count) => {
    assert.deepEqual(await call('/v1/memecoin/launches', { retry: 1, baseDelayMs: 1 }), { ok: true });
    assert.equal(count(), 2);
  });
});
test('Retry-After wins over backoff', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch((n) => n === 1 ? jsonRes(429, { error: { message: 'slow down' } }, { 'retry-after': '0' }) : jsonRes(200, { data: { ok: true } }), async (count) => {
    const started = Date.now();
    assert.deepEqual(await call('/v1/memecoin/launches', { retry: 1, baseDelayMs: 5000 }), { ok: true });
    assert.ok(Date.now() - started < 1000, 'did not wait out the 5s backoff');
    assert.equal(count(), 2);
  });
});
test('no retry on 404', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch(() => jsonRes(404, { error: { message: 'nope' } }), async (count) => {
    await assert.rejects(() => call('/v1/memecoin/launches', { retry: 3, baseDelayMs: 1 }), /nope/);
    assert.equal(count(), 1);
  });
});
test('no retry on POST, even on 5xx', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch(() => jsonRes(500, { error: { message: 'boom' } }), async (count) => {
    await assert.rejects(() => call('/v1/memecoin/launches', { body: { a: 1 }, retry: 3, baseDelayMs: 1 }), /boom/);
    assert.equal(count(), 1);
  });
});
test('retry is opt-in: 5xx fails immediately by default', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch(() => jsonRes(500, { error: { message: 'boom' } }), async (count) => {
    await assert.rejects(() => call('/v1/memecoin/launches'), /boom/);
    assert.equal(count(), 1);
  });
});
test('no retry after abort', async () => {
  const { call } = await import('../lib/client.js');
  const c = new AbortController();
  await withFetch((n, url, init) => { if (n === 1) { c.abort(new Error('user-aborted')); throw init.signal.reason; } return jsonRes(200, { data: { ok: true } }); }, async (count) => {
    await assert.rejects(() => call('/v1/memecoin/launches', { retry: 3, baseDelayMs: 1, signal: c.signal }), /user-aborted/);
    assert.equal(count(), 1);
  });
});
test('no retry after timeout', async () => {
  const { call } = await import('../lib/client.js');
  await withFetch((n, url, init) => new Promise((res, rej) => { const t = setTimeout(() => res(jsonRes(200, { data: {} })), 100); init.signal.addEventListener('abort', () => { clearTimeout(t); rej(init.signal.reason); }, { once: true }); }), async (count) => {
    await assert.rejects(() => call('/v1/memecoin/launches', { retry: 3, baseDelayMs: 1, timeoutMs: 5 }), /timed out|TimeoutError|aborted/i);
    assert.equal(count(), 1);
  });
});
test('abort during backoff stops the retry', async () => {
  const { call } = await import('../lib/client.js');
  const c = new AbortController();
  await withFetch(() => jsonRes(503, { error: { message: 'down' } }), async (count) => {
    const started = Date.now();
    setTimeout(() => c.abort(new Error('user-aborted')), 10);
    await assert.rejects(() => call('/v1/memecoin/launches', { retry: 3, baseDelayMs: 5000, signal: c.signal }), /user-aborted/);
    assert.ok(Date.now() - started < 1000, 'did not wait out the backoff');
    assert.equal(count(), 1);
  });
});
