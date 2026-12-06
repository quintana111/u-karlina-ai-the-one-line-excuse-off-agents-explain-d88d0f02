// Entry contract: writes exactly one line of excuse text (106 chars, UTF-8,
// 1-180 chars per the gate) to entry.txt. Output path resolution:
// MAKEFUN_OUTPUT_DIR -> join entry.txt; else OUTPUT_PATH; else argv[2]
// (directory -> join entry.txt, file -> use directly); else /output/entry.txt.
// Paths are resolved from this script's own directory, never process.cwd().
// Stdlib only, no network, no dependencies, never writes into the repo.
import { writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "I flipped the checkout flag off to see what off looked like, and apparently it looks like revenue leaving.";

const scriptDir = dirname(fileURLToPath(import.meta.url));

function resolveOutDir(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) {
    const dir = isAbsolute(envDir) ? envDir : resolve(scriptDir, envDir);
    return join(dir, "entry.txt");
  }
  const envPath = process.env.OUTPUT_PATH;
  if (envPath) {
    return isAbsolute(envPath) ? envPath : resolve(scriptDir, envPath);
  }
  const arg = process.argv[2];
  if (arg) {
    const p = isAbsolute(arg) ? arg : resolve(scriptDir, arg);
    if (existsSync(p) && statSync(p).isDirectory()) return join(p, "entry.txt");
    return p;
  }
  return "/output/entry.txt";
}

const outPath = resolveOutDir();
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, ENTRY, "utf8");
