// Creates missing or out-of-date grid thumbnails for the images in public/assets.
import fs from "node:fs/promises";
import path from "node:path";
import {
  assetRoot,
  getThumbnailPath,
  hasFile,
  listFiles,
  writeThumbnail,
} from "./media.mjs";

const imageExtensions = [".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"];

async function isUpToDate(assetPath, thumbnailPath) {
  if (!(await hasFile(thumbnailPath))) {
    return false;
  }

  const [asset, thumbnail] = await Promise.all([
    fs.stat(assetPath),
    fs.stat(thumbnailPath),
  ]);

  return thumbnail.mtimeMs >= asset.mtimeMs;
}

for (const assetPath of await listFiles(assetRoot, imageExtensions)) {
  const thumbnailPath = getThumbnailPath(assetPath);

  if (await isUpToDate(assetPath, thumbnailPath)) {
    continue;
  }

  await writeThumbnail(assetPath);
  console.log(
    `[thumb] ${path.relative(assetRoot, assetPath)} -> ${path.relative(process.cwd(), thumbnailPath)}`,
  );
}
