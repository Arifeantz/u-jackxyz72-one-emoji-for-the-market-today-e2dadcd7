/**
 * One Emoji for the Market Today — 🤕
 *
 * The market on Sun 6 Dec 2026, ~13:00 WIB: BTC $43,949, flat on the
 * day (-0.67% in 24h) but -25.7% over 7 days. 72 hours earlier it was
 * $56,814; the 3-day range ran $41,334–$56,959. ETH $1,387 (-0.71%),
 * SOL $58.76 (+2.98%, bouncing a little). The story is not the crash
 * any more — the 3 Dec flush to ~$41–44k already happened. Today the
 * market is the morning after: wounded, patched up, dazed, still
 * standing. That is a face with a head-bandage, not a chart arrow,
 * not a skull, not blood: 🤕.
 *
 * The program derives the emoji from those market numbers and writes
 * exactly one emoji — and nothing else — to /output/entry.txt: no
 * words, no letters, no numbers, no punctuation, no trailing newline.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The market, Sun 6 Dec 2026 ~13:00 WIB (USD).
const btcNow = 43949; // BTC, flat on the day
const btc72hAgo = 56814; // BTC three days earlier
const btc3dLow = 41334; // the 3 Dec flush low
const btc24hPct = -0.67; // BTC 24h change, %
const btc7dPct = -25.7; // BTC 7-day change, %

// The 3-day drop: (43949 - 56814) / 56814 = -22.8%. A flush of
// >=20% in three days, with the low near $41k, is a wound, not a
// routine dip. But the 24h change is nearly flat, so the market is
// no longer falling — it is sitting up, bandaged, woozy.
const drop3d = (btcNow - btc72hAgo) / btc72hAgo; // -0.228
const flushed = drop3d <= -0.2 && btc3dLow < 45000;
const stabilising = Math.abs(btc24hPct) < 2;
const stillFalling = btc24hPct <= -5;

// Pick by the market's state, not by mood. Each branch names the
// state it answers, so the pick stays honest if the numbers move:
//   flushed + stabilising -> 🤕 bandaged, dazed, still standing
//   still falling           -> 📉 the fall is the story today
//   deep weekly loss only   -> 🩹 a wound being dressed
//   anything else           -> 😐 nothing worth a face
// Bandaged-and-dazed beats bandage alone: a face reads at a glance
// as "the market got hurt and is still conscious", while 🩹 is just
// the dressing. Dead (💀) or blood (🩸) would lie about today: the
// market is neither dead nor bleeding any more — it is patched up.
const emoji = flushed && stabilising
  ? "🤕"
  : stillFalling
    ? "📉"
    : btc7dPct < -10
      ? "🩹"
      : "😐";

// Gate: exactly one emoji, 1–280 chars, no whitespace, and one of
// the candidates the derivation above can produce. Fail loudly
// rather than producing an invalid entry file.
const candidates = ["🤕", "📉", "🩹", "😐"];
if (
  [...emoji].length !== 1 ||
  emoji.length > 280 ||
  /\s/.test(emoji) ||
  !candidates.includes(emoji)
) {
  throw new Error(`invalid market emoji: ${JSON.stringify(emoji)}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", emoji, "utf8");

// Read back what was written: the file on disk must be byte-exact —
// same bytes, no trailing newline smuggled in by the writer.
const written = readFileSync("/output/entry.txt");
if (!written.equals(Buffer.from(emoji, "utf8"))) {
  throw new Error("entry.txt does not match the chosen emoji");
}
