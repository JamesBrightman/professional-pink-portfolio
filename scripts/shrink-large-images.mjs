// Downsizes still .webp items larger than any screen needs, in place.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { assetRoot, listFiles, megabytes, toWebp } from "./media.mjs";

const maxDimension = 2400;
const dryRun = process.argv.includes("--dry-run");

let count = 0;
let bytesBefore = 0;
let bytesAfter = 0;

for (const filePath of await listFiles(assetRoot, [".webp"])) {
  const source = await fs.readFile(filePath);
  const { width, height, pages = 1 } = await sharp(source).metadata();

  if (pages > 1 || Math.max(width, height) <= maxDimension) {
    continue;
  }

  const output = await toWebp(source, {
    resize: { width: maxDimension, height: maxDimension, fit: "inside" },
  }).toBuffer();

  if (output.length >= source.length) {
    continue;
  }

  if (!dryRun) {
    await fs.writeFile(filePath, output);
  }

  count += 1;
  bytesBefore += source.length;
  bytesAfter += output.length;
  console.log(
    `${path.relative(assetRoot, filePath)}: ${megabytes(source.length)} -> ${megabytes(output.length)}`,
  );
}

console.log(
  `${dryRun ? "Would shrink" : "Shrank"} ${count} images: ${megabytes(bytesBefore)} -> ${megabytes(bytesAfter)}`,
);
