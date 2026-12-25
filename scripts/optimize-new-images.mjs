// Converts PNG and JPG items to WebP with a thumbnail, updates their data.json
// entry and moves the source files into originals/.
import fs from "node:fs/promises";
import path from "node:path";
import {
  assetRoot,
  getThumbnailPath,
  hasFile,
  listFiles,
  originalRoot,
  toWebp,
  writeThumbnail,
} from "./media.mjs";

const dryRun = process.argv.includes("--dry-run");
const sources = await listFiles(assetRoot, [".jpeg", ".jpg", ".png"]);

for (const source of sources) {
  const label = path.relative(assetRoot, source);
  const { dir, name, base } = path.parse(source);
  const outputName = `${name}.webp`;
  const outputPath = path.join(dir, outputName);
  const originalPath = path.join(originalRoot, label);
  const metadataPath = path.join(dir, "data.json");
  const metadata = JSON.parse(await fs.readFile(metadataPath, "utf8"));
  const item = metadata.find(
    ({ fileName }) => fileName === base || fileName === outputName,
  );

  if (!item) {
    throw new Error(`Missing entry for ${label} in ${metadataPath}.`);
  }

  console.log(`${label} -> ${outputName}`);

  if (dryRun) {
    continue;
  }

  if (!(await hasFile(outputPath))) {
    await toWebp(source).toFile(outputPath);
  }

  if (!(await hasFile(getThumbnailPath(source)))) {
    await writeThumbnail(source);
  }

  if (item.fileName !== outputName) {
    item.fileName = outputName;
    await fs.writeFile(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
  }

  await fs.mkdir(path.dirname(originalPath), { recursive: true });
  await fs.rename(source, originalPath);
}

console.log(
  `${dryRun ? "Would convert" : "Converted"} ${sources.length} images`,
);
