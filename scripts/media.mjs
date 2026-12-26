// Shared by the media scripts.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const assetRoot = path.join(process.cwd(), "public", "assets");
export const thumbnailRoot = path.join(
  process.cwd(),
  "public",
  "assets-thumbs",
);
export const originalRoot = path.join(process.cwd(), "originals");

export const megabytes = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;

/** Lists files in a folder and its subfolders that have one of the extensions. */
export async function listFiles(root, extensions) {
  const entries = await fs.readdir(root, {
    recursive: true,
    withFileTypes: true,
  });

  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        extensions.includes(path.extname(entry.name).toLowerCase()),
    )
    .map((entry) => path.join(entry.parentPath, entry.name));
}

export async function hasFile(filePath) {
  return fs.access(filePath).then(
    () => true,
    () => false,
  );
}

/** Converts an image to WebP, keeping animation and applying its rotation. */
export function toWebp(input, { quality = 76, animated = false, resize } = {}) {
  return sharp(input, { animated, limitInputPixels: false })
    .rotate()
    .resize({ ...resize, withoutEnlargement: true })
    .webp({ quality, effort: 6 });
}

export function getThumbnailPath(assetPath) {
  const { dir, name } = path.parse(path.relative(assetRoot, assetPath));

  return path.join(thumbnailRoot, dir, `${name}.webp`);
}

export async function writeThumbnail(assetPath) {
  const thumbnailPath = getThumbnailPath(assetPath);

  await fs.mkdir(path.dirname(thumbnailPath), { recursive: true });
  await toWebp(assetPath, {
    animated: /\.(gif|webp)$/i.test(assetPath),
    resize: { width: 420 },
  }).toFile(thumbnailPath);
}
