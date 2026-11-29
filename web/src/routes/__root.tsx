import { createRootRoute, HeadContent, Link, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import { ChimiProvider } from "@/components/chimi/provider";
import { Shell } from "@/components/chimi/shell";
import { Empty } from "@/components/chimi/ui";
import { Analytics } from "@vercel/analytics/react";
import appCss from "../styles.css?url";
import { NETWORK } from "@/lib/chimi/network";
import { INTRO_GATE } from "@/lib/chimi/intro";
import { pageCards, pageCardUrl, shareMeta } from "@/lib/chimi/share-rules";

const HOME_CARD = pageCards(NETWORK.name, NETWORK.l1?.name).home;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#090a0e" },
      { name: "color-scheme", content: "dark" },
      // A page without a card of its own (a trader's, Analytics) shares the home page's. Pages set theirs in their own
      // head (lib/chimi/share-rules.ts), and theirs win.
      ...shareMeta({
        title: HOME_CARD.title,
        tab: "Chimi",
        description: HOME_CARD.description,
        image: pageCardUrl("home"),
        alt: `Chimi: ${HOME_CARD.headline}`,
      }),
    ],
    links: [
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://cdn.jsdelivr.net", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      // Pretendard covers Latin and Hangul in one family and only downloads the glyph ranges a page uses.
      { rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" },
      // The serif is for the Korean accents and the house seals.
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@900&family=Song+Myung&display=swap" },
    ],
  }),
  notFoundComponent: () => (
    <main className="page pt-10 pb-16">
      <div className="card">
        <Empty
          mark="없음"
          title="There’s nothing at this address"
          action={
            <Link to="/" className="btn btn-primary">
              Back to the feed
            </Link>
          }
        >
          The page may have moved, or the link was mistyped.
        </Empty>
      </div>
    </main>
  ),
  component: () => (
    // The script above may have marked <html> before React woke up; that difference is expected.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Whether the home page's opening plays, settled before anything is drawn (lib/chimi/intro.ts). */}
        <ScriptOnce>{INTRO_GATE}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <ChimiProvider>
          <Shell>
            <Outlet />
          </Shell>
        </ChimiProvider>
        <Analytics />
        <Scripts />
      </body>
    </html>
  ),
});
