import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import ffprobe from "ffprobe-static";
import sharp from "sharp";
import { z } from "zod";
import { withBasePath } from "@/lib/publicPath";

export const ASSET_CATEGORIES = ["professional", "personal"] as const;
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

const metadataSchema = z.array(
  z.object({
    fileName: z.string().min(1),
    title: z.string().min(1),
    description: z.string().optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  }),
);

export type AssetMetadata = z.infer<typeof metadataSchema>[number];

export type AssetFile = Omit<AssetMetadata, "fileName"> & {
  src: string;
  thumbnailSrc?: string;
  kind: "image" | "video";
  width: number;
  height: number;
};

const ASSET_ROOT = path.join(process.cwd(), "public", "assets");
const THUMBNAIL_ROOT = path.join(process.cwd(), "public", "assets-thumbs");
const IMAGE_EXTENSIONS = [".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"];
const VIDEO_EXTENSIONS = [".mov", ".mp4", ".webm"];

const execFileAsync = promisify(execFile);

/** Lists every path under a folder, relative to it and with forward slashes. */
async function listPaths(root: string) {
  const paths = await fs.readdir(root, { recursive: true });

  return paths.map((filePath) => filePath.replaceAll(path.sep, "/"));
}

async function readMetadata(category: AssetCategory) {
  const file = path.join(ASSET_ROOT, category, "data.json");
  const items = metadataSchema.parse(
    JSON.parse(await fs.readFile(file, "utf8")),
  );

  return items.map((item) => [`${category}/${item.fileName}`, item] as const);
}

async function readImageSize(filePath: string) {
  const { autoOrient } = await sharp(filePath).metadata();

  return { width: autoOrient.width, height: autoOrient.height };
}

async function readVideoSize(filePath: string) {
  const { stdout } = await execFileAsync(ffprobe.path, [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height",
    "-of",
    "csv=p=0",
    filePath,
  ]);
  const [width, height] = stdout.split(",").map(Number);

  return { width, height };
}

/** Reads every item, or one category's, newest first. */
export async function getAssets(
  onlyCategory?: AssetCategory,
): Promise<AssetFile[]> {
  const metadata = new Map<string, AssetMetadata>(
    (await Promise.all(ASSET_CATEGORIES.map(readMetadata))).flat(),
  );
  const paths = await listPaths(ASSET_ROOT);
  const thumbnails = new Set(await listPaths(THUMBNAIL_ROOT));
  const assets: AssetFile[] = [];

  for (const assetPath of paths) {
    const { dir, name, ext } = path.posix.parse(assetPath);
    const isVideo = VIDEO_EXTENSIONS.includes(ext.toLowerCase());

    if (!isVideo && !IMAGE_EXTENSIONS.includes(ext.toLowerCase())) {
      continue;
    }

    if (!ASSET_CATEGORIES.some((category) => category === dir)) {
      throw new Error(
        `${assetPath} must be directly inside public/assets/${ASSET_CATEGORIES.join(" or public/assets/")}.`,
      );
    }

    const item = metadata.get(assetPath);

    if (!item) {
      throw new Error(
        `Missing metadata for ${assetPath}. Add it to ${dir}/data.json.`,
      );
    }

    if (onlyCategory && dir !== onlyCategory) {
      continue;
    }

    const src = withBasePath(`/assets/${assetPath}`);
    const thumbnailPath = `${dir}/${name}.webp`;
    const hasThumbnail = thumbnails.has(thumbnailPath);
    const size = isVideo
      ? await readVideoSize(path.join(ASSET_ROOT, assetPath))
      : await readImageSize(
          hasThumbnail
            ? path.join(THUMBNAIL_ROOT, thumbnailPath)
            : path.join(ASSET_ROOT, assetPath),
        );

    assets.push({
      src,
      thumbnailSrc: hasThumbnail
        ? withBasePath(`/assets-thumbs/${thumbnailPath}`)
        : isVideo
          ? undefined
          : src,
      kind: isVideo ? "video" : "image",
      title: item.title,
      description: item.description,
      date: item.date,
      ...size,
    });
  }

  return assets.sort((a, b) => b.date.localeCompare(a.date));
}
