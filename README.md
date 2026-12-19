# pump.fun API for JavaScript

pump.fun API client for JavaScript: new launches, bonding curve progress, graduations, dev history, first buyers, bundles, holders and a live WebSocket stream, in one zero-dependency package.

[![npm](https://img.shields.io/npm/v/@blixtrade/pumpfun-api?color=14f195)](https://www.npmjs.com/package/@blixtrade/pumpfun-api) [![CI](https://github.com/blixtrade/pumpfun-api/actions/workflows/test.yml/badge.svg)](https://github.com/blixtrade/pumpfun-api/actions/workflows/test.yml) [![GitHub stars](https://img.shields.io/github/stars/blixtrade/pumpfun-api?style=flat&color=14f195)](https://github.com/blixtrade/pumpfun-api/stargazers) [![Good first issues](https://img.shields.io/github/issues/blixtrade/pumpfun-api/good%20first%20issue?label=good%20first%20issues&color=7c3aed)](https://github.com/blixtrade/pumpfun-api/labels/good%20first%20issue) ![Node 18+](https://img.shields.io/badge/node-%E2%89%A518-5FA04E) ![Dependencies: 0](https://img.shields.io/badge/dependencies-0-2ea44f) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<p align="center">
  <img src="assets/demo.svg" alt="pumpfun-api demo" width="820">
</p>

<p>
  <a href="https://memecoinapi.com"><b>Powered by memecoinapi.com</b></a>: one API for pump.fun and every memecoin launchpad.
  &nbsp;<a href="https://memecoinapi.com/keys"><b>Get an API key &rarr;</b></a>
</p>

[![npm version](https://img.shields.io/npm/v/%40blixtrade%2Fpumpfun-api?color=14f195)](https://www.npmjs.com/package/@blixtrade/pumpfun-api) [![npm downloads](https://img.shields.io/npm/dm/%40blixtrade%2Fpumpfun-api)](https://www.npmjs.com/package/@blixtrade/pumpfun-api) ![license](https://img.shields.io/badge/license-MIT-green) ![node](https://img.shields.io/badge/node-%3E%3D18-blue) ![deps](https://img.shields.io/badge/dependencies-0-brightgreen)

## Use it from Node

```bash
npm install @blixtrade/pumpfun-api
```

```js
import { pump, stream } from '@blixtrade/pumpfun-api';

const { launches } = await pump.launches({ limit: 10 });
const mint = launches[0].mint;

const curve = await pump.curveProgress(mint);      // % to graduation
const dev = await pump.coinCreator(mint);           // dev's launch record
const snipers = await pump.firstBuyers(mint, { limit: 20 });
const bundled = await pump.bundles(mint);

stream({ channel: 'graduations', onEvent: (e) => console.log('graduated', e.mint) });  // Node 22+
```

Node 18 or newer, no dependencies. The key is read from `MEMECOINAPI_KEY`.

## What it calls

- [`GET /v1/memecoin/launches`](https://memecoinapi.com/endpoints/launches/)
- [`GET /v1/memecoin/token/:mint/curve/progress`](https://memecoinapi.com/endpoints/curve-progress/)
- [`GET /v1/memecoin/token/:mint/creator`](https://memecoinapi.com/endpoints/coin-creator/)
- [`GET /v1/memecoin/token/:mint/first-buyers`](https://memecoinapi.com/endpoints/first-buyers/)
- [`GET /v1/memecoin/token/:mint/bundles`](https://memecoinapi.com/endpoints/bundles/)
- [`GET /v1/memecoin/stream`](https://memecoinapi.com/endpoints/stream/)

The full API (60+ memecoin endpoints) is in the [memecoin-api SDK](https://github.com/blixtrade/memecoin-api) and the [Python SDK](https://github.com/blixtrade/memecoin-api-python).

## More free tools

- [memecoin-api](https://github.com/blixtrade/memecoin-api)
- [pumpfun-new-tokens](https://github.com/blixtrade/pumpfun-new-tokens)
- [memecoin-safety-score](https://github.com/blixtrade/memecoin-safety-score)
- [pumpfun-bonding-curve](https://github.com/blixtrade/pumpfun-bonding-curve)
- [memecoin-bundle-checker](https://github.com/blixtrade/memecoin-bundle-checker)
- [pumpfun-sniper-checker](https://github.com/blixtrade/pumpfun-sniper-checker)
- [pumpfun-dev-checker](https://github.com/blixtrade/pumpfun-dev-checker)
- [memecoin-trending](https://github.com/blixtrade/memecoin-trending)
- [memecoin-holders](https://github.com/blixtrade/memecoin-holders)
- [memecoin-honeypot-checker](https://github.com/blixtrade/memecoin-honeypot-checker)
- [pumpfun-graduation-tracker](https://github.com/blixtrade/pumpfun-graduation-tracker)
- [pumpfun-stream](https://github.com/blixtrade/pumpfun-stream)
- [memecoin-wallet-pnl](https://github.com/blixtrade/memecoin-wallet-pnl)
- [memecoin-price](https://github.com/blixtrade/memecoin-price)
- [pumpfun-creator-fees](https://github.com/blixtrade/pumpfun-creator-fees)
- [memecoin-launchpad-tracker](https://github.com/blixtrade/memecoin-launchpad-tracker)
- [memecoin-scanner](https://github.com/blixtrade/memecoin-scanner)
- [smart-money-tracker](https://github.com/blixtrade/smart-money-tracker)
- [pumpfun-sniper-alerts](https://github.com/blixtrade/pumpfun-sniper-alerts)
- [memecoin-telegram-bot](https://github.com/blixtrade/memecoin-telegram-bot)
- [pumpfun-discord-alerts](https://github.com/blixtrade/pumpfun-discord-alerts)
- [memecoin-mcp-server](https://github.com/blixtrade/memecoin-mcp-server)
- [memecoin-portfolio-tracker](https://github.com/blixtrade/memecoin-portfolio-tracker)
- [memecoin-copycat-checker](https://github.com/blixtrade/memecoin-copycat-checker)
- [memecoin-api-python](https://github.com/blixtrade/memecoin-api-python)

## Contributing

Issues and pull requests are welcome. If this saved you time, a star helps other people find it.

Not affiliated with pump.fun, Telegram, Discord or any launchpad named here. Nothing here is financial advice.

## License

MIT
