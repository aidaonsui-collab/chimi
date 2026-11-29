import { createFileRoute } from "@tanstack/react-router";
import { NETWORK } from "@/lib/chimi/network";
import { isPageKey, pageCards } from "@/lib/chimi/share-rules";

/**
 * GET /api/card/page/<page>: that page's preview card, a 1200×630 JPEG (share-rules.ts says what each page's says).
 * The URL carries ?v=CARD_VERSION, so it's kept for days; a new design gets a new URL.
 */
export const Route = createFileRoute("/api/card/page/$key")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = isPageKey(params.key) ? params.key : "home";
        const card = pageCards(NETWORK.name, NETWORK.l1?.name)[key];
        try {
          const { pageCardJpeg } = await import("@/server/card/render");
          const jpeg = await pageCardJpeg({ headline: card.headline, sub: card.sub, path: card.path, network: NETWORK.name });
          return new Response(new Uint8Array(jpeg), {
            headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400" },
          });
        } catch (e) {
          console.error("[card/page]", e instanceof Error ? e.message : e);
          return new Response("card unavailable", { status: 503, headers: { "cache-control": "no-store" } });
        }
      },
    },
  },
});
