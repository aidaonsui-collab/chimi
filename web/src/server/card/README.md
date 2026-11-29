# Preview cards

The pictures that show when a Chimi link is pasted into X, Telegram, Discord or a chat app. `render.tsx` draws them
(satori lays out, resvg paints, jpeg-js encodes); `coin.ts` reads what a coin's card says; the copy and the `<head>` tags
are in `lib/chimi/share-rules.ts`; they're served from `routes/api/card.page.$key.ts` and `routes/api/card.coin.$address.ts`.

Built into the server bundle with `?inline` (nothing fetched at run time):

- `Pretendard-{Bold,SemiBold,Medium}.woff`: Pretendard 1.3.9 (SIL Open Font License 1.1), cut down with fonttools to
  Latin, Latin-1, Latin Extended-A, common punctuation and the 2,350 Hangul syllables of KS X 1001 (about 235 KB each).
- `roof.jpg`: `public/banner.png` at 1200 wide, cropped to 1200×630.
- `mark.jpg`: a copy of `public/brand/mark.jpg`, the seal.

Emoji in a coin's name are drawn from Twemoji 15.1 (jsDelivr, CC-BY 4.0), fetched when a card needs one.

Changing the design? Bump `CARD_VERSION` in share-rules.ts so apps that keep a card for days fetch the new one.
