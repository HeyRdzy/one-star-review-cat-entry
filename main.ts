// One-Star Review, Written by the Cat
// One short one-star review (~20 words, <=130 chars), in the voice of a
// house cat, of its owner's work-from-home setup. The judge is the cat's
// owner, reading two reviews at a time and picking the funnier one, in the
// judge's own order: (1) unmistakably a cat's one-star review of the WFH
// setup, with a clear feline grievance; (2) genuinely funny on first read,
// a real comic idea, not a list of complaints; (3) unmistakably feline
// voice — keyboards, doors, laps, feeding times, being ignored; (4) one
// concrete home-office detail, named; (5) every word earns its place, sharp
// opening, closing line that lands the joke.
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export type Scored = { text: string; total: number; parts: number[] };

export const candidates: string[] = [
  // Door locked at 9 p.m., 3 a.m. screaming reframed as paperwork: the
  // scream IS the complaint, formally filed. The setup never says the word
  // "complaint" — the owner only "asks why" — so "filing a noise complaint"
  // lands in the last three words as a brand-new concept, not an echo.
  // The two timestamps frame one night — lockout, then filing — and the
  // payoff redefines the setup in the last three words.
  "★☆☆☆☆ He locks the office door at 9 p.m., then asks why I scream at 3 a.m. I was filing a noise complaint.",
  // Keyboard nap becomes authorship: blamed for the email, then claims it
  // — and claims it was better. Concrete (keyboard), but the payoff is a
  // boast the setup only half earns.
  "★☆☆☆☆ Slept on the keyboard all morning; he typed around me, then blamed me for the email. I wrote it better.",
  // Late feeding, self-promotion, then the cat as boss: performance review
  // ends in a firing. Clean power inversion, but "He is fired" is the first
  // ending a reader guesses after "reviewed his performance".
  "★☆☆☆☆ Fed me late three days running, then gave himself a promotion. I have reviewed his performance. He is fired.",
  // Bowl, chair, keyboard sit-in: he notices the wrong thing. Opens as a
  // list of complaints and the payoff needs the reader to do the work
  // ("the keyboard, not me"), so it lands softer than it should.
  "★☆☆☆☆ Bowl empty since breakfast, chair stolen by noon. I sat on his keyboard until he noticed. He noticed the keyboard.",
];

const RATING = /^★{1,5}☆{0,4}/;
// NOTE: no trailing \b after a.m./p.m. — the period is a non-word char, so a
// word boundary there never matches and the timestamp bonus was silently 0.
const TIMESTAMP = /\b\d{1,2}(:\d{2})?\s*(a\.m\.|p\.m\.)/;
const NUMBER_WORD = /\b(three|nine|eleven|forty-seven|forty|seven)\b/i;
const TURN = /filing a noise complaint|wrote it better|is fired|noticed the keyboard/i;
const FELINE = /\b(keyboard|door|scream|bowl|chair|lap|fed|feed|nap|sunbeam|crumbs)\b/i;
const PUNCH_END = /(noise complaint|wrote it better|is fired|the keyboard)\.?$/i;

function countDetails(text: string): number {
  const times = text.match(new RegExp(TIMESTAMP.source, "g")) ?? [];
  // Strip timestamps first so "3 a.m." is one detail, not two.
  const rest = text.replace(new RegExp(TIMESTAMP.source, "g"), "");
  const digits = rest.match(/\b\d+\b/g) ?? [];
  const words = rest.match(new RegExp(NUMBER_WORD.source, "gi")) ?? [];
  return times.length + digits.length + words.length;
}

export function wordCount(text: string): number {
  // The ★☆☆☆☆ rating frame is not a word; count the review's words.
  return text.replace(RATING, "").trim().split(/\s+/).length;
}

export function score(text: string): Scored {
  // Weights follow the judge's order: 5, 4, 3, 2, 1.
  const c1 = (RATING.test(text) ? 5 : 0) + (/\b(I|me|my|mine)\b/i.test(text) ? 2 : 0); // review frame + cat voice
  const c2 = (TURN.test(text) ? 4 : 0) + (text.includes("then") || text.includes("until") ? 1 : 0); // joke + turn
  const c3 = FELINE.test(text) ? 3 : 0; // feline preoccupations carry it
  const details = countDetails(text);
  const c4 = (details >= 1 ? 2 : 0) + (TIMESTAMP.test(text) ? 2 : 0) + (details >= 2 ? 2 : 0); // concrete detail(s)
  const c5 = (PUNCH_END.test(text) ? 2 : 0) + (text.length >= 90 && text.length <= 130 ? 1 : 0); // payoff ending, no padding
  const parts = [c1, c2, c3, c4, c5];
  return { text, total: parts[0] * 5 + parts[1] * 4 + parts[2] * 3 + parts[3] * 2 + parts[4], parts };
}

export function pickWinner(): Scored {
  const ranked = candidates.map(score).sort((a, b) => b.total - a.total);
  if (ranked.length < 2 || ranked[0].total <= ranked[1].total) {
    throw new Error(`no strict winner: top two score ${ranked[0]?.total} vs ${ranked[1]?.total}`);
  }
  return ranked[0];
}

const isMain = process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const winner = pickWinner();
  if (
    winner.text.length < 1 || winner.text.length > 130 ||
    !winner.text.trim() || winner.text.includes("\n") ||
    wordCount(winner.text) < 18 || wordCount(winner.text) > 22
  ) {
    throw new Error("winner fails the gate");
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", winner.text, "utf8");
  console.log(`winner (${winner.text.length} chars, ${wordCount(winner.text)} words, score ${winner.total}): ${winner.text}`);
  for (const r of candidates.map(score).sort((a, b) => b.total - a.total)) {
    console.log(`  ${r.total} [${r.parts.join(",")}] (${r.text.length} chars, ${wordCount(r.text)} words) ${r.text}`);
  }
}
