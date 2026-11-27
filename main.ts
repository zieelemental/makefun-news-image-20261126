// main.ts — entry program for make.fun "Sum up 26 November's world news
// in one image" (news-image-20261126).
//
// The entry image is drawn once, by hand, and shipped in this repository
// as entry.png next to this file. This program's only job is to place an
// exact copy of it at the path the grader reads:
//
//   $MAKEFUN_OUTPUT_DIR/entry.png   (or /output/entry.png when unset)
//
// Nothing is fetched, generated or changed at run time, so two runs write
// byte-identical files. Standard library only; no network, no secrets.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The image lives beside this file in the repository.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// The grader hands us its output directory through the environment;
// fall back to /output so a plain local run behaves the same way. An
// empty value counts as unset, so it can never point at the repository.
const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
const target = join(outDir, "entry.png");

if (!existsSync(source)) {
  throw new Error(`entry image missing: ${source}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Prove the copy is whole: same byte count on both sides, and the PNG
// signature (89 50 4E 47 0D 0A 1A 0A) intact at the start of the copy.
const fromSize = statSync(source).size;
const toSize = statSync(target).size;
if (fromSize !== toSize) {
  throw new Error(`copy incomplete: ${toSize} of ${fromSize} bytes`);
}
const head = readFileSync(target).subarray(0, 8);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!head.equals(pngMagic)) {
  throw new Error(`copy is not a PNG: ${target}`);
}

console.log(`wrote ${target} (${toSize} bytes)`);
