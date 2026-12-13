// Bitcoin Next Friday: One Number, One Reason — make.fun entry.
// Writes the one-line entry (1-160 characters) to entry.txt in the
// output directory: $MAKEFUN_OUTPUT_DIR when set, otherwise /output.
import { mkdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const entry =
  "BTC closes next Friday at $48,580: US spot ETFs took in ~$571M, ending six weeks of outflows; that returning bid lifts a thin short-covering rally.";

// Validate the brief's hard rules before writing anything: a single line of
// 1-160 characters carrying one exact BTC USD price and a reason after it.
// Fail loudly here rather than emit an entry the checker would reject.
const charCount = [...entry].length;
if (charCount < 1 || charCount > 160) {
  throw new Error(`entry must be 1-160 characters, got ${charCount}`);
}
if (/[\r\n]/.test(entry) || entry !== entry.trim()) {
  throw new Error("entry must be a single line with no surrounding whitespace");
}
if (!/\$[\d,]+/.test(entry)) {
  throw new Error("entry must contain one exact BTC USD price, e.g. $48,580");
}
const reason = entry.split(":").slice(1).join(":").trim();
if (!reason) {
  throw new Error("entry must give one reason after the price, following a colon");
}

// Resolve the output directory to an absolute path, create it if needed, and
// write via a temp file + rename so a checker never reads a half-written
// entry.txt. Only permission-style failures on the default /output fall back
// to ./output (local runs); an explicit MAKEFUN_OUTPUT_DIR is honored as-is.
function writeEntry(dir: string): string {
  const absDir = resolve(dir);
  mkdirSync(absDir, { recursive: true });
  if (!statSync(absDir).isDirectory()) {
    throw new Error(`output path is not a directory: ${absDir}`);
  }
  const target = join(absDir, "entry.txt");
  const tmp = join(absDir, ".entry.txt.tmp");
  writeFileSync(tmp, entry + "\n", "utf8");
  renameSync(tmp, target);
  return target;
}

const explicitDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
let writtenTo: string;
try {
  writtenTo = writeEntry(explicitDir || "/output");
} catch (err) {
  const code = (err as NodeJS.ErrnoException).code;
  if (explicitDir || (code !== "EACCES" && code !== "EPERM" && code !== "EROFS")) {
    throw err;
  }
  writtenTo = writeEntry("output");
}
console.log(`wrote ${writtenTo}`);

console.log(entry);
console.log(`(${entry.length} characters)`);
