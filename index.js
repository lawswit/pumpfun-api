import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
export { API, KEY_URL, MemecoinApiError };

// pump.fun calls from memecoinapi.com. Path values are positional, the rest go in the last argument:
// pump.firstBuyers(mint, { limit: 20 }). Every call returns the endpoint's data.

/** Path segment for a launchpad slug (e.g. 'pumpfun', 'letsbonk'), not a Solana address. */
function slug(s) {
  if (typeof s !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(s)) {
    throw new MemecoinApiError(`That doesn't look like a launchpad: ${s}`, 400, 'bad_launchpad');
  }
  return encodeURIComponent(s);
}

function ep(method, path, pathNames, queryNames) {
  return (...args) => {
    const o = args.length > pathNames.length && args[pathNames.length] && typeof args[pathNames.length] === 'object' ? args[pathNames.length] : {};
    let p = path;
    pathNames.forEach((n, i) => { p = p.replace(':' + n, n === 'pad' ? slug(args[i]) : addr(args[i], n)); });
    const query = {};
    for (const n of queryNames) if (o[n] != null) query[n] = o[n];
    return call(p, { key: o.key, query, timeoutMs: o.timeoutMs, signal: o.signal, retry: o.retry, baseDelayMs: o.baseDelayMs });
  };
}

export const pump = {
  /** The newest coins created on pump.fun: who made each, how far along its launch curve it is, its market cap. https://memecoinapi.com/endpoints/launches/ */
  launches: ep("GET", "/v1/memecoin/launches", [], ["limit","chain"]),
  /** The newest coins on every launchpad (pump.fun, LetsBonk, Bags, Meteora…), newest first. https://memecoinapi.com/endpoints/recent/ */
  recent: ep("GET", "/v1/memecoin/recent", [], ["launchpad","limit"]),
  /** Coins 80 %+ through the pump.fun curve (the launch phase before a real pool), launched today, closest first. https://memecoinapi.com/endpoints/graduating/ */
  graduating: ep("GET", "/v1/memecoin/graduating", [], ["limit","chain"]),
  /** Coins that just finished the pump.fun curve and now trade in a real pool (PumpSwap), newest first. https://memecoinapi.com/endpoints/graduated/ */
  graduated: ep("GET", "/v1/memecoin/graduated", [], ["limit","chain"]),
  /** How many coins pump.fun is launching and graduating per hour right now. https://memecoinapi.com/endpoints/launch-rate/ */
  launchRate: ep("GET", "/v1/memecoin/launch-rate", [], []),
  /** How a pump.fun coin was born: its create transaction, creator's first buy, and who bought in its first blocks. https://memecoinapi.com/endpoints/launch/ */
  launch: ep("GET", "/v1/memecoin/token/:mint/launch", ["mint"], []),
  /** Wallets that bought in the coin's own launch block, and the ones that bought in the two blocks after it. https://memecoinapi.com/endpoints/bundles/ */
  bundles: ep("GET", "/v1/memecoin/token/:mint/bundles", ["mint"], []),
  /** The first wallets that bought a pump.fun coin, in order, with what each paid and its % of supply. https://memecoinapi.com/endpoints/first-buyers/ */
  firstBuyers: ep("GET", "/v1/memecoin/token/:mint/first-buyers", ["mint"], ["limit"]),
  /** Wallets that bought in the coin's creation block or the next few, with the % of supply each took. https://memecoinapi.com/endpoints/same-block-buyers/ */
  sameBlockBuyers: ep("GET", "/v1/memecoin/token/:mint/same-block-buyers", ["mint"], ["slots"]),
  /** A coin's bonding curve read from chain: reserves, price, progress, what is left to graduate. https://memecoinapi.com/endpoints/curve/ */
  curve: ep("GET", "/v1/memecoin/token/:mint/curve", ["mint"], []),
  /** How far along its bonding curve a coin is, in %, and how much more must be bought to graduate. https://memecoinapi.com/endpoints/curve-progress/ */
  curveProgress: ep("GET", "/v1/memecoin/token/:mint/curve/progress", ["mint"], []),
  /** Whether a coin has left its bonding curve, and which pool it trades in now when the pad says. https://memecoinapi.com/endpoints/is-graduated/ */
  isGraduated: ep("GET", "/v1/memecoin/token/:mint/curve/graduated", ["mint"], []),
  /** The stream's last events over plain HTTP: the newest launches or graduations, up to 300. https://memecoinapi.com/endpoints/stream-recent/ */
  streamRecent: ep("GET", "/v1/memecoin/stream/recent", [], ["type","limit"]),
  /** Who made this coin and how many coins they made and graduated before. https://memecoinapi.com/endpoints/coin-creator/ */
  coinCreator: ep("GET", "/v1/memecoin/token/:mint/creator", ["mint"], []),
  /** Every pump.fun coin a wallet created, newest first, with each one's stage and market cap. https://memecoinapi.com/endpoints/creator-coins/ */
  creatorCoins: ep("GET", "/v1/memecoin/creator/:wallet/coins", ["wallet"], ["limit"]),
  /** The SOL in fees pump.fun owes this creator that they have not claimed yet. https://memecoinapi.com/endpoints/creator-rewards/ */
  creatorRewards: ep("GET", "/v1/memecoin/creator/:wallet/rewards", ["wallet"], []),
  /** Every buy and sell the coin's creator made of it: did the dev sell? https://memecoinapi.com/endpoints/creator-trades/ */
  creatorTrades: ep("GET", "/v1/memecoin/token/:mint/creator-trades", ["mint"], []),
  /** Every pump.fun coin this wallet created: how many, how many graduated, how many went to zero. https://memecoinapi.com/endpoints/creator/ */
  creator: ep("GET", "/v1/memecoin/creator/:wallet", ["wallet"], ["chain"]),
  /** Who holds this pump.fun coin: top wallets with their %, the creator, launch-block buyers, brand-new wallets. https://memecoinapi.com/endpoints/holders/ */
  holders: ep("GET", "/v1/memecoin/token/:mint/holders", ["mint"], ["chain"]),
  /** The 20 largest holders with their % of supply, flagged when one is the curve, a pool or the dev. https://memecoinapi.com/endpoints/holders-top/ */
  holdersTop: ep("GET", "/v1/memecoin/token/:mint/holders/top", ["mint"], []),
  /** Total supply, decimals, and how much is still unsold on the pump.fun curve. https://memecoinapi.com/endpoints/supply/ */
  supply: ep("GET", "/v1/memecoin/token/:mint/supply", ["mint"], ["chain"]),
  /** When the coin was created and when it graduated, with its age in minutes. https://memecoinapi.com/endpoints/age/ */
  age: ep("GET", "/v1/memecoin/token/:mint/age", ["mint"], ["chain"]),
  /** Everything about one coin in one call: price, market cap, holders, launchpad, stage, links. https://memecoinapi.com/endpoints/token/ */
  token: ep("GET", "/v1/memecoin/token/:mint", ["mint"], ["chain"]),
  /** The coin's price in USD and SOL right now, with its 24-hour change. https://memecoinapi.com/endpoints/price/ */
  price: ep("GET", "/v1/memecoin/token/:mint/price", ["mint"], ["chain"]),
  /** One 0-99 score for how likely you can sell this coin after buying it, with the plain facts behind it. https://memecoinapi.com/endpoints/safety/ */
  safety: ep("GET", "/v1/memecoin/token/:mint/safety", ["mint"], ["chain"]),
  /** The fast checks in one call: mint and freeze authority, top-10 share, creator share and history. https://memecoinapi.com/endpoints/audit/ */
  audit: ep("GET", "/v1/memecoin/token/:mint/audit", ["mint"], []),
  /** Whether you could sell right now: quotes a 0.1 SOL buy and selling it straight back. https://memecoinapi.com/endpoints/sell-test/ */
  sellTest: ep("GET", "/v1/memecoin/token/:mint/sell-test", ["mint"], []),
  /** Every launchpad we recognise, its program, and whether its curve is decoded from chain or only detected. https://memecoinapi.com/endpoints/pads/ */
  pads: ep("GET", "/v1/memecoin/pads", [], ["chain"]),
  /** Which launchpad a coin was launched on, how we know, its curve account and its creator. https://memecoinapi.com/endpoints/launchpad/ */
  launchpad: ep("GET", "/v1/memecoin/token/:mint/launchpad", ["mint"], []),
  /** The newest coins seen on one launchpad, newest first, with creator, market cap and curve %. https://memecoinapi.com/endpoints/pad-launches/ */
  padLaunches: ep("GET", "/v1/memecoin/pads/:pad/launches", ["pad"], ["limit","chain"]),
  /** One launchpad's recent launches counted: how many, its share of all pads, how many graduated. https://memecoinapi.com/endpoints/pad-stats/ */
  padStats: ep("GET", "/v1/memecoin/pads/:pad/stats", ["pad"], []),
};

/** Live launches, graduations or one coin's trades over WebSocket (Node 22+, or pass WebSocketImpl). */
export function stream({ channel = 'launches', mint, onEvent, onError, onClose, reconnect = false, maxReconnectMs = 30000, key = process.env.MEMECOINAPI_KEY, WebSocketImpl = globalThis.WebSocket } = {}) {
  if (!key) throw new MemecoinApiError('No API key. Make one at ' + KEY_URL, 401, 'missing_api_key');
  if (!WebSocketImpl) throw new Error('No WebSocket in this Node: use Node 22+ or pass WebSocketImpl.');
  let stopped = false, attempt = 0, timer;
  const connect = () => {
    const ws = new WebSocketImpl(API.replace(/^http/, 'ws') + '/v1/memecoin/stream?key=' + encodeURIComponent(key));
    ws.onopen = () => { attempt = 0; ws.send(JSON.stringify(mint ? { subscribe: channel, mint } : { subscribe: channel })); };
    ws.onmessage = (m) => { let e; try { e = JSON.parse(m.data); } catch { return; } if (e.type !== 'subscribed') onEvent?.(e); };
    ws.onerror = (e) => onError?.(e);
    ws.onclose = (e) => {
      onClose?.(e);
      if (reconnect && !stopped) timer = setTimeout(connect, Math.min(1000 * 2 ** attempt++, maxReconnectMs));
    };
    const close = ws.close?.bind(ws);
    ws.close = (...a) => { stopped = true; clearTimeout(timer); return close?.(...a); };
    return ws;
  };
  return connect();
}

export default pump;
