// Local checks for the one-star cat review: the gate the sealed scorer
// enforces (1-130 chars, single line, non-blank), the ~20-word brief, and
// that the winner strictly outscores every other candidate.
import { candidates, pickWinner, score, wordCount } from "./main.ts";

const winner = pickWinner();

if (winner.text.length < 1 || winner.text.length > 130) {
  throw new Error(`gate: winner is ${winner.text.length} chars, must be 1-130`);
}
if (!winner.text.trim() || winner.text.includes("\n")) {
  throw new Error("gate: winner is blank or multi-line");
}
const words = wordCount(winner.text);
if (words < 18 || words > 22) {
  throw new Error(`brief: winner is ${words} words, must be about 20 (18-22)`);
}
if (!winner.text.startsWith("★☆☆☆☆")) {
  throw new Error("brief: winner must open with the one-star rating frame");
}
for (const c of candidates) {
  if (c === winner.text) continue;
  const s = score(c);
  if (s.total >= winner.total) {
    throw new Error(`no strict winner: ${s.total} vs winner ${winner.total}: ${c}`);
  }
  if (c.length < 1 || c.length > 130) throw new Error(`gate: candidate ${c.length} chars: ${c}`);
}
console.log(`OK: winner ${winner.text.length} chars, ${words} words, score ${winner.total}`);
console.log(winner.text);
