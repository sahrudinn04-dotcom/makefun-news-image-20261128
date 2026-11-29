import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// The image lives next to this program in the repo; the grader runs it
// with no network, so the entry is a plain deterministic copy.
const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const targetPath = join(outDir, "entry.png");

const image = readFileSync(sourcePath);

// A PNG always starts with these eight bytes.
const pngSignature = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
if (!image.subarray(0, 8).equals(pngSignature)) {
  throw new Error("entry.png does not start with the PNG signature");
}

// The competition caps the image at 1 MiB and 1024 by 1024 pixels.
// Dimensions live in the IHDR chunk: big-endian uint32 at offsets 16/20.
const MAX_BYTES = 1024 * 1024;
if (image.length > MAX_BYTES) {
  throw new Error(`entry.png is ${image.length} bytes, over the 1 MiB limit`);
}
const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(targetPath, image);

// Confirm the copy is byte for byte identical to the source.
const written = readFileSync(targetPath);
if (!written.equals(image)) {
  throw new Error("written entry.png does not match the source");
}
console.log(`copied entry.png (${image.length} bytes, ${width}x${height}) to ${targetPath}`);
