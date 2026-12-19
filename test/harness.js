import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const fx = JSON.parse(readFileSync(new URL('./fixtures.json', import.meta.url), 'utf8'));
const routes = {
  "/v1/memecoin/launches": "launches",
  "/v1/memecoin/pads/[^/]+/launches": "launches",
  "/v1/memecoin/pads/[^/]+/stats": "launches",
  "/v1/memecoin/token/[^/]+/first-buyers": "launches"
};
export let calls = [];
export const reset = () => { calls = []; };
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  calls.push({ url: String(url), init });
  if (init.signal?.aborted) throw init.signal.reason;
  if (u.searchParams.get('limit') === '99') await new Promise((res, rej) => { const t = setTimeout(res, 60); init.signal?.addEventListener('abort', () => { clearTimeout(t); rej(init.signal.reason); }, { once: true }); });
  if (u.hostname !== 'api.memecoinapi.com') return new Response(JSON.stringify({ ok: true, result: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  const hit = Object.entries(routes).find(([p]) => u.pathname.match(new RegExp('^' + p + '$')));
  if (!hit) return new Response(JSON.stringify({ error: { message: 'unexpected ' + u.pathname } }), { status: 404 });
  return new Response(JSON.stringify({ data: fx[hit[1]] }), { status: 200, headers: { 'content-type': 'application/json' } });
};
process.env.MEMECOINAPI_KEY = 'c2a_test';
export { test, assert, fx };
