import { getAddress, isAddress } from "viem";
import type { Deployment } from "@/lib/chimi/chain";
import { loadCoin, wethPerToken } from "@/lib/chimi/market";
import type { CoinCard } from "@/lib/chimi/share-rules";
import { tokenImage } from "@/server/token-meta";
import bundled from "../../../public/deployments.json";

/*
 * What a coin's preview card says: its name, ticker, picture and market cap, read the way the board reads them
 * (market cap = the pool's price × the billion coins, in ETH, × ETH's dollar price). Kept a couple of minutes per
 * instance, since a link pasted into a busy chat is fetched by many apps at once.
 */

const SUPPLY = 1_000_000_000;
const KEEP_MS = 2 * 60_000;
const cache = new Map<string, { at: number; card: CoinCard | null }>();

let eth: { usd: number; at: number } | undefined;

/** ETH in dollars from Coinbase (the price the app shows), kept a minute. */
async function ethUsd(): Promise<number | undefined> {
  if (eth && Date.now() - eth.at < 60_000) return eth.usd;
  try {
    const res = await fetch("https://api.coinbase.com/v2/prices/ETH-USD/spot", { signal: AbortSignal.timeout(2500) });
    const n = Number(((await res.json()) as { data?: { amount?: string } }).data?.amount);
    if (Number.isFinite(n) && n > 0) eth = { usd: n, at: Date.now() };
  } catch {
    /* the last price, if any */
  }
  return eth?.usd;
}

/** A Chimi coin's card, or null when the address isn't one of Chimi's coins. Throws only when the chain can't be read. */
export async function coinCard(address: string): Promise<CoinCard | null> {
  if (!isAddress(address, { strict: false })) return null;
  const token = getAddress(address);
  const key = token.toLowerCase();
  const kept = cache.get(key);
  if (kept && Date.now() - kept.at < KEEP_MS) return kept.card;

  const [coin, usd, image] = await Promise.all([loadCoin(bundled as Deployment, token), ethUsd(), tokenImage(token).catch(() => undefined)]);
  const card: CoinCard | null = coin
    ? {
        token: key,
        name: coin.name,
        symbol: coin.symbol,
        image,
        capUsd: usd ? (Number(wethPerToken(coin.sqrtPriceX96, coin.tokenIs0)) / 1e18) * SUPPLY * usd : undefined,
      }
    : null;
  cache.set(key, { at: Date.now(), card });
  return card;
}

/** The card for a page's tags: gives up after `ms` (the page is still sent, with a plain coin card) rather than hold it. */
export async function coinCardQuick(address: string, ms = 1500): Promise<CoinCard | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([coinCard(address), new Promise<null>((done) => (timer = setTimeout(() => done(null), ms)))]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
