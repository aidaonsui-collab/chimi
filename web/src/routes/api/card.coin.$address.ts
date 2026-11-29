import { createFileRoute } from "@tanstack/react-router";
import { compactUsd } from "@/lib/chimi/format";
import { NETWORK } from "@/lib/chimi/network";
import { pageCards } from "@/lib/chimi/share-rules";

/**
 * GET /api/card/coin/<address>: the coin's preview card, a 1200×630 JPEG with its picture, name, ticker and market cap.
 * The market cap moves, so the CDN keeps a card ten minutes. An address that isn't a Chimi coin gets the home card.
 */
export const Route = createFileRoute("/api/card/coin/$address")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const [{ coinCardJpeg, pageCardJpeg }, { coinCard }] = await Promise.all([import("@/server/card/render"), import("@/server/card/coin")]);
          const coin = await coinCard(params.address).catch(() => null);
          if (!coin) {
            const home = pageCards(NETWORK.name).home;
            const jpeg = await pageCardJpeg({ headline: home.headline, sub: home.sub, path: home.path, network: NETWORK.name });
            return new Response(new Uint8Array(jpeg), { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=60, s-maxage=300" } });
          }
          const cap = coin.capUsd !== undefined && coin.capUsd > 0 ? compactUsd(coin.capUsd) : undefined;
          const jpeg = await coinCardJpeg(coin, NETWORK.name, cap);
          return new Response(new Uint8Array(jpeg), {
            headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=300, s-maxage=600, stale-while-revalidate=86400" },
          });
        } catch (e) {
          console.error("[card/coin]", e instanceof Error ? e.message : e);
          return new Response("card unavailable", { status: 503, headers: { "cache-control": "no-store" } });
        }
      },
    },
  },
});
