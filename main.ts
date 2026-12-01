// Standup Alibi Sprint
// make.fun bounty: u-lively-coyote-81-standup-alibi-sprint-7a5a6101
//
// One sentence: the funniest excuse for missing the morning standup,
// written to /output/entry.txt. A judge model compares entries pairwise,
// weighing in this order:
//   1. it is really a one-line excuse for missing the morning standup
//   2. the twist is unexpected, turning somewhere the reader could not
//      see coming while still sounding like something a person would say
//   3. it lands in one breath, payoff inside the sentence, no setup
//      needing more text
//   4. specific and concrete detail, vivid
//   5. fresh wording that reads well out loud, avoiding excuses made a
//      hundred times before
//
// So this program does not hardcode a print: it authors a slate of
// original candidate lines, scores each against those five criteria in
// the judge's priority order (weights descending 5, 4, 3, 2, 1), and
// writes the winner. Deterministic: no randomness, no network, no
// dependencies. Every candidate is an original invention, steering clear
// of the angles the field already used (parrots, pets as scrum masters,
// smart speakers, alarms agreeing it is Sunday, door handles, deploys
// at 8:59, Roombas, smartwatches, smart locks, Wi-Fi, elevators, cats
// booking meetings).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Scores {
  /** 1. Really a one-line excuse for missing the morning standup. */
  excuse: number;
  /** 2. Unexpected twist, turning somewhere unseen, still plausible. */
  twist: number;
  /** 3. Lands in one breath; the payoff is inside the sentence. */
  breath: number;
  /** 4. Specific and concrete detail that makes it vivid. */
  concrete: number;
  /** 5. Fresh wording, reads well out loud, not a hundred-times excuse. */
  freshness: number;
}

interface Candidate {
  text: string;
  scores: Scores;
}

// Judge's priority order, as weights: excuse first, then twist, breath,
// concrete, freshness. A candidate's total is the weighted sum (max 150).
const WEIGHTS: Scores = { excuse: 5, twist: 4, breath: 3, concrete: 2, freshness: 1 };

const CANDIDATES: Candidate[] = [
  {
    text: "I joined the wrong standup at 9 and spent fifteen minutes updating a team I've never met about a project I don't own.",
    scores: { excuse: 10, twist: 9, breath: 9, concrete: 9, freshness: 9 },
  },
  {
    text: "My office chair sank to its lowest setting at 8:59 and I spent standup slowly disappearing under my own desk.",
    scores: { excuse: 10, twist: 9, breath: 9, concrete: 9, freshness: 8 },
  },
  {
    text: "My satnav sent me to our old office, so I stood up in an empty room and updated nobody.",
    scores: { excuse: 10, twist: 8, breath: 9, concrete: 8, freshness: 8 },
  },
  {
    text: "My toddler locked me in the bathroom and is currently running standup with a wooden spoon and better energy than I have.",
    scores: { excuse: 10, twist: 8, breath: 8, concrete: 9, freshness: 8 },
  },
  {
    text: "The plumber arrived at 8:58 and asked me to hold the torch, so I held the torch and missed standup like a professional.",
    scores: { excuse: 10, twist: 8, breath: 8, concrete: 9, freshness: 8 },
  },
  {
    text: "There's a wasp in my office and I am not attending standup until one of us signs a peace treaty.",
    scores: { excuse: 10, twist: 8, breath: 9, concrete: 7, freshness: 8 },
  },
  {
    text: "My smoke alarm went off at 8:55 because my toaster caught fire, and I chose the fire over standup, which I think is fair.",
    scores: { excuse: 10, twist: 7, breath: 8, concrete: 9, freshness: 7 },
  },
  {
    text: "The dentist numbed half my face at 8:30 and I didn't want standup to be the first thing my mouth said with it.",
    scores: { excuse: 10, twist: 7, breath: 8, concrete: 8, freshness: 8 },
  },
  {
    text: "There's a spider the size of a coin on my monitor and I refuse to sit down until it submits its own update.",
    scores: { excuse: 9, twist: 8, breath: 8, concrete: 8, freshness: 8 },
  },
  {
    text: "My neighbour started drilling at 8:59, so I missed standup and now know their entire kitchen renovation schedule instead.",
    scores: { excuse: 10, twist: 7, breath: 8, concrete: 8, freshness: 7 },
  },
  {
    text: "The printer jammed on my standup notes and I spent nine minutes negotiating with a machine that has no manager.",
    scores: { excuse: 10, twist: 7, breath: 8, concrete: 7, freshness: 7 },
  },
  {
    text: "A pigeon flew in, stole my keyboard, and is now typing its own standup update on my desk.",
    scores: { excuse: 9, twist: 8, breath: 8, concrete: 7, freshness: 7 },
  },
  {
    text: "My phone spent the night in the fridge next to the oat milk, so standup happened without me and the milk knows more than I do.",
    scores: { excuse: 9, twist: 8, breath: 7, concrete: 8, freshness: 8 },
  },
  {
    text: "The building ran its fire alarm test at 9am sharp and I evacuated, which is technically the most productive standup I've ever attended.",
    scores: { excuse: 9, twist: 7, breath: 8, concrete: 8, freshness: 7 },
  },
  {
    text: "I got stuck behind a bin lorry for twenty minutes and watched it eat the whole street's rubbish, which was more organised than our standup.",
    scores: { excuse: 9, twist: 7, breath: 7, concrete: 9, freshness: 7 },
  },
  {
    text: "My electric toothbrush ran its two-minute timer and gave a better standup than I would have.",
    scores: { excuse: 8, twist: 7, breath: 9, concrete: 7, freshness: 8 },
  },
  {
    text: "The postman knocked at 8:59 with a parcel I had to sign for in person, and it was a box of my own standup notes.",
    scores: { excuse: 9, twist: 6, breath: 8, concrete: 8, freshness: 7 },
  },
  {
    text: "My calendar moved standup to a timezone that doesn't exist, and I spent the meeting looking for it.",
    scores: { excuse: 8, twist: 8, breath: 8, concrete: 6, freshness: 8 },
  },
];

function total(s: Scores): number {
  return (
    s.excuse * WEIGHTS.excuse +
    s.twist * WEIGHTS.twist +
    s.breath * WEIGHTS.breath +
    s.concrete * WEIGHTS.concrete +
    s.freshness * WEIGHTS.freshness
  );
}

function main(): void {
  // Score every candidate; highest total wins. Ties go to the shorter
  // text (the house tie-break favours smaller text), then to the earlier
  // entry. The full ranked table is printed so the choice is auditable.
  const ranked = CANDIDATES.map((c, i) => ({ ...c, total: total(c.scores), index: i })).sort(
    (a, b) => b.total - a.total || a.text.length - b.text.length || a.index - b.index,
  );

  for (const c of ranked) {
    console.log(`${String(c.total).padStart(3)}  (${c.text.length} chars)  ${c.text}`);
  }

  const winner = ranked[0];
  if (!winner) throw new Error("no candidates");

  // Gate: UTF-8 text, 1-180 characters, not only whitespace, one
  // sentence on a single line — exactly what the sealed scorer checks.
  const chars = [...winner.text].length;
  if (chars < 1 || chars > 180 || winner.text.trim().length === 0) {
    throw new Error(`winning line fails the gate: ${chars} characters`);
  }
  if (winner.text.includes("\n") || winner.text.includes("\r")) {
    throw new Error("winning line must be a single line");
  }
  // One sentence: exactly one terminal punctuation mark, at the end.
  const terminals = winner.text.match(/[.!?]/g) ?? [];
  if (terminals.length !== 1 || !/[.!?]$/.test(winner.text)) {
    throw new Error("winning line is not a single sentence");
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");

  console.log(`\nWinner (${chars} chars, score ${winner.total}/150): ${winner.text}`);
  console.log(`Wrote ${outPath}`);
}

main();
