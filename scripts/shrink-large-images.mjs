import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Downsizes still .webp assets larger than any screen needs, in place, using
// the same WebP settings as optimize-new-images.mjs.
const assetRoot = path.join(process.cwd(), "public", "assets");
const maxDimension = 2400;
const dryRun = process.argv.includes("--dry-run");
const megabytes = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;

let count = 0;
let bytesBefore = 0;
let bytesAfter = 0;

const entries = await fs.readdir(assetRoot, {
  recursive: true,
  withFileTypes: true,
});

for (const entry of entries) {
  if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".webp") {
    continue;
  }

  const filePath = path.join(entry.parentPath, entry.name);
  const source = await fs.readFile(filePath);
  const { width, height, pages = 1 } = await sharp(source).metadata();

  if (pages > 1 || Math.max(width, height) <= maxDimension) {
    continue;
  }

  const output = await sharp(source, { limitInputPixels: false })
    .rotate()
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 76, effort: 6 })
    .toBuffer();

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
