// npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { SITE, coinMeta, coinShare, fitText, isPageKey, nameSize, pageCards, pageMeta, shareMeta, ticker } from "../src/lib/chimi/share-rules.ts";

type Tag = { title?: string; name?: string; property?: string; content?: string };
const tag = (tags: Tag[], key: string) => tags.find((t) => t.property === key || t.name === key)?.content;

test("every page's card leads to its own page on chimi.club, with its own picture", () => {
  const cards = pageCards("GIWA Sepolia");
  for (const [key, card] of Object.entries(cards)) {
    assert.ok(isPageKey(key));
    const tags = pageMeta(key as keyof typeof cards, "GIWA Sepolia") as Tag[];
    assert.equal(tags[0]!.title, card.title);
    assert.equal(tag(tags, "og:url"), `${SITE}${card.path}`);
    assert.match(tag(tags, "og:image")!, new RegExp(`^${SITE}/api/card/page/${key}\\?v=\\d+$`));
    assert.equal(tag(tags, "twitter:image"), tag(tags, "og:image"));
    assert.equal(tag(tags, "twitter:card"), "summary_large_image");
    assert.equal(tag(tags, "og:image:type"), "image/jpeg");
    // Nothing points at the old address any more.
    assert.ok(!JSON.stringify(tags).includes("vercel.app"));
  }
  assert.equal(isPageKey("nope"), false);
});

test("the network and Ethereum side are named where the copy needs them", () => {
  const cards = pageCards("GIWA", "Ethereum");
  assert.match(cards.home.description, /on GIWA in one transaction/);
  assert.match(cards.bridge.description, /from Ethereum to GIWA/);
});

test("the site-wide fallback doesn't claim a page's link, and the tab title can differ from the card's", () => {
  const tags = shareMeta({ title: "Card title", tab: "Chimi", description: "d", image: "i", alt: "a" }) as Tag[];
  assert.equal(tags[0]!.title, "Chimi");
  assert.equal(tag(tags, "og:title"), "Card title");
  assert.equal(tag(tags, "og:url"), undefined);
});

test("a coin's card names it, with its market cap when there is one", () => {
  const known = coinShare({ name: "chimi", symbol: "CHIMI", capUsd: 5200 }, "GIWA Sepolia");
  assert.equal(known.title, "chimi ($CHIMI) · Chimi");
  assert.match(known.description, /^Market cap \$5\.2K\. Trade \$CHIMI on GIWA Sepolia/);
  assert.doesNotMatch(coinShare({ name: "x", symbol: "X" }, "GIWA").description, /Market cap/);
  assert.doesNotMatch(coinShare({ name: "x", symbol: "X", capUsd: 0 }, "GIWA").description, /Market cap/);

  const tags = coinMeta("0xABCDEF0000000000000000000000000000000001", { token: "0xabc", name: "Frog", symbol: "FROG", capUsd: 1e6 }, "GIWA") as Tag[];
  assert.equal(tag(tags, "og:url"), `${SITE}/coin/0xabcdef0000000000000000000000000000000001`);
  assert.match(tag(tags, "og:image")!, /\/api\/card\/coin\/0xabcdef0000000000000000000000000000000001\?v=\d+$/);
  assert.equal(tag(tags, "og:title"), "Frog ($FROG) · Chimi");

  // Not read in time (or not a coin): a plain coin card, still with the coin's own picture link.
  const plain = coinMeta("0xabc", null, "GIWA") as Tag[];
  assert.equal(tag(plain, "og:title"), "A coin on Chimi");
  assert.match(tag(plain, "og:image")!, /\/api\/card\/coin\/0xabc\?/);
});

test("tickers and names are written the way people read them, and cut to fit", () => {
  assert.equal(ticker("FROG"), "$FROG");
  assert.equal(ticker("$FROG"), "$FROG");
  assert.equal(fitText("  short  ", 10), "short");
  assert.equal(fitText("The Extremely Long Coin Name Of Doom And More", 30), "The Extremely Long Coin Name…");
  assert.equal(fitText("Supercalifragilisticexpialidocious", 10), "Supercali…");
  // An emoji or a Hangul syllable counts as one character, never split in half.
  assert.equal(fitText("🐸🐸🐸🐸", 3), "🐸🐸…");
  assert.equal(fitText("치미치미치미", 4), "치미치…");
  assert.ok(nameSize("FROG") > nameSize("Gwanghwamun Gate") && nameSize("Gwanghwamun Gate") > nameSize("The Extremely Long Coin Name Of Doom"));
});
