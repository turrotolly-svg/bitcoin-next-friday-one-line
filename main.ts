// Bitcoin Next Friday: One Number, One Reason — make.fun entry.
// Writes the one-line entry (1-160 characters) to entry.txt in the
// output directory: $MAKEFUN_OUTPUT_DIR when set, otherwise /output.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry =
  "BTC closes next Friday at $48,580: US spot ETFs took in ~$571M, ending six weeks of outflows; that returning bid lifts a thin short-covering rally.";

if (entry.length < 1 || entry.length > 160 || entry.includes("\n")) {
  throw new Error(`entry must be one line of 1-160 characters, got ${entry.length}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), entry + "\n", "utf8");
} catch (err) {
  if (process.env.MAKEFUN_OUTPUT_DIR) throw err;
  // Local runs without a writable /output fall back to ./output.
  mkdirSync("output", { recursive: true });
  writeFileSync(join("output", "entry.txt"), entry + "\n", "utf8");
}

console.log(entry);
console.log(`(${entry.length} characters)`);
