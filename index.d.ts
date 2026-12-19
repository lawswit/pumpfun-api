export declare const API: string;
export declare const KEY_URL: string;

export declare class MemecoinApiError extends Error {
  constructor(message: string, status?: number, code?: string);
  name: 'MemecoinApiError';
  status?: number;
  code?: string;
}

export interface PumpOptions {
  key?: string;
  limit?: number;
  chain?: string;
  launchpad?: string;
  slots?: number;
  type?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export type PumpResult = Promise<any>;

export interface Pump {
  launches(options?: PumpOptions): PumpResult;
  recent(options?: PumpOptions): PumpResult;
  graduating(options?: PumpOptions): PumpResult;
  graduated(options?: PumpOptions): PumpResult;
  launchRate(options?: PumpOptions): PumpResult;
  launch(mint: string, options?: PumpOptions): PumpResult;
  bundles(mint: string, options?: PumpOptions): PumpResult;
  firstBuyers(mint: string, options?: PumpOptions): PumpResult;
  sameBlockBuyers(mint: string, options?: PumpOptions): PumpResult;
  curve(mint: string, options?: PumpOptions): PumpResult;
  curveProgress(mint: string, options?: PumpOptions): PumpResult;
  isGraduated(mint: string, options?: PumpOptions): PumpResult;
  streamRecent(options?: PumpOptions): PumpResult;
  coinCreator(mint: string, options?: PumpOptions): PumpResult;
  creatorCoins(wallet: string, options?: PumpOptions): PumpResult;
  creatorRewards(wallet: string, options?: PumpOptions): PumpResult;
  creatorTrades(mint: string, options?: PumpOptions): PumpResult;
  creator(wallet: string, options?: PumpOptions): PumpResult;
  holders(mint: string, options?: PumpOptions): PumpResult;
  holdersTop(mint: string, options?: PumpOptions): PumpResult;
  supply(mint: string, options?: PumpOptions): PumpResult;
  age(mint: string, options?: PumpOptions): PumpResult;
  token(mint: string, options?: PumpOptions): PumpResult;
  price(mint: string, options?: PumpOptions): PumpResult;
  safety(mint: string, options?: PumpOptions): PumpResult;
  audit(mint: string, options?: PumpOptions): PumpResult;
  sellTest(mint: string, options?: PumpOptions): PumpResult;
  pads(options?: PumpOptions): PumpResult;
  launchpad(mint: string, options?: PumpOptions): PumpResult;
  padLaunches(pad: string, options?: PumpOptions): PumpResult;
  padStats(pad: string, options?: PumpOptions): PumpResult;
}

export declare const pump: Pump;

export interface StreamOptions {
  channel?: string;
  mint?: string;
  onEvent?: (event: any) => void;
  onError?: (event: unknown) => void;
  onClose?: (event: unknown) => void;
  reconnect?: boolean;
  maxReconnectMs?: number;
  key?: string;
  WebSocketImpl?: typeof WebSocket;
}

export declare function stream(options?: StreamOptions): WebSocket;

export default pump;
