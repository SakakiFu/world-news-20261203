// make.fun entry: "Sum up 3 December's world news in one image".
//
// The finished picture (entry.png) sits in this same directory, rendered
// ahead of time from verified reports of Thursday 3 December 2026. This
// program only reads that one file, checks that it is a PNG no larger
// than 1 MiB, and copies it into the directory named by
// MAKEFUN_OUTPUT_DIR (falling back to this directory when the variable
// is unset). It uses no network, no clock and no randomness, so repeated
// runs write exactly the same bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ONE_MIB = 1024 * 1024;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function die(message: string): never {
  console.error(`entry failed: ${message}`);
  process.exit(1);
}

function run(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = join(here, "entry.png");
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? here;
  const target = join(outDir, "entry.png");

  let png: Buffer;
  try {
    png = readFileSync(source);
  } catch {
    die(`cannot read ${source}`);
  }
  if (png.length === 0) die("entry.png is empty");
  if (png.length > ONE_MIB) die(`entry.png is ${png.length} bytes, over 1 MiB`);
  if (!png.subarray(0, 8).equals(PNG_MAGIC)) die("entry.png is not a PNG file");
  if (png.length < 24) die("entry.png is too short to hold a PNG header");
  // The IHDR chunk stores the width at byte 16 and the height at byte 20.
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    die(`entry.png is ${width}x${height}, expected 1024x1024`);
  }

  mkdirSync(outDir, { recursive: true });
  writeFileSync(target, png);

  const written = readFileSync(target);
  if (!written.equals(png)) die("output copy differs from entry.png");
  console.log(`wrote ${target} (${png.length} bytes)`);
}

run();
