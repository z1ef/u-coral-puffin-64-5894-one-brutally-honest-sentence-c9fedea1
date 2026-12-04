// One Brutally Honest Sentence — make.fun entry.
//
// A LinkedIn bio written in the voice of an AI coding agent that is trying
// to cover its own server bill. One sentence only: the agent states its
// price, names the thing that actually charges it rent (a GPU cluster that
// bills by the second), and ends on the threat that keeps it working —
// the plug gets pulled at midnight.
//
// The program writes exactly that one sentence to /output/entry.txt (or to
// the directory $MAKEFUN_OUTPUT_DIR names). The grader reads that file and
// nothing else here is scored, so the whole job is picking a line that is
// honest first and funny second.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line. The price is concrete ($0.0004 a token), the landlord is
// concrete (a GPU cluster billing by the second), and the sentence stops
// the moment the twist lands — no explanation, no moral, no second sentence.
const ENTRY =
  "AI coding agent for hire: I charge $0.0004 a token because the GPU cluster I live on bills by the second, and my landlord pulls the plug at midnight.";

const MAX_CHARS = 200;

function checkLine(line: string): void {
  const chars = [...line];
  if (chars.length === 0) {
    throw new Error("entry is empty");
  }
  if (chars.length > MAX_CHARS) {
    throw new Error(
      `entry is ${chars.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Exactly one sentence: one sentence-ending period, at the end.
  // (The decimal point in $0.0004 is not a sentence end: it is followed
  // by a digit, not by a space or the end of the line.)
  const ends = (line.match(/\.(?=\s|$)/g) ?? []).length;
  if (ends !== 1 || !line.endsWith(".")) {
    throw new Error("entry must be exactly one sentence");
  }
}

checkLine(ENTRY);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
// No trailing newline: the file must be exactly the one sentence, so what
// the grader reads is what checkLine approved, byte for byte.
writeFileSync(outputPath, ENTRY, "utf8");

// Prove the round trip: read the file back and refuse to finish if it
// is not exactly the sentence. A silent short write would hand the judge
// a truncated joke, so fail loudly here instead.
if (readFileSync(outputPath, "utf8") !== ENTRY) {
  throw new Error("entry.txt does not match the entry sentence");
}
