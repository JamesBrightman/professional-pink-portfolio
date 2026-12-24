// Compresses videos in public/assets to H.264 MP4, which every browser plays.
// Each video gets the smallest version that still closely matches its source,
// and is only replaced when that saves enough space. Sources move to originals/.
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import ffprobe from "ffprobe-static";

const assetRoot = path.join(process.cwd(), "public", "assets");
const originalRoot = path.join(process.cwd(), "originals");
const ffmpegPath = process.env.FFMPEG_PATH ?? "ffmpeg";
const videoExtensions = new Set([".mov", ".mp4", ".webm"]);
const maxSide = 1920;
const qualityLevels = [23, 25, 27]; // x264 CRF: higher is smaller
const minSimilarity = 0.985; // SSIM against the source, where 1 is identical
const minSaving = 0.2;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const nameFilters = args.filter((arg) => !arg.startsWith("--"));

const megabytes = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;
const stem = (fileName) => path.parse(fileName).name.toLowerCase();

function run(command, commandArgs) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0
        ? resolve({ stdout, stderr })
        : reject(new Error(`${command} failed: ${stderr.slice(-1000)}`)),
    );
  });
}

async function listVideos(root) {
  const entries = await fs.readdir(root, {
    recursive: true,
    withFileTypes: true,
  });

  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        videoExtensions.has(path.extname(entry.name).toLowerCase()),
    )
    .map((entry) => path.join(entry.parentPath, entry.name));
}

async function probe(filePath) {
  const { stdout } = await run(ffprobe.path, [
    "-v",
    "error",
    "-show_streams",
    "-of",
    "json",
    filePath,
  ]);
  const { streams } = JSON.parse(stdout);

  return {
    video: streams.find((stream) => stream.codec_type === "video"),
    audio: streams.find((stream) => stream.codec_type === "audio"),
  };
}

async function encode(source, output, crf, filter, audio) {
  await run(ffmpegPath, [
    "-v",
    "error",
    "-y",
    "-i",
    source,
    "-map",
    "0:v:0",
    "-map",
    "0:a:0?",
    "-map_metadata",
    "-1",
    "-vf",
    filter,
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    String(crf),
    ...(audio?.codec_name === "aac"
      ? ["-c:a", "copy"]
      : ["-c:a", "aac", "-b:a", "128k"]),
    "-movflags",
    "+faststart",
    output,
  ]);
}

async function measureSimilarity(output, source, filter) {
  const { stderr } = await run(ffmpegPath, [
    "-hide_banner",
    "-i",
    output,
    "-i",
    source,
    "-lavfi",
    `[1:v:0]${filter}[source];[0:v:0][source]ssim`,
    "-an",
    "-f",
    "null",
    "-",
  ]);
  const match = /SSIM .*All:([\d.]+)/.exec(stderr);

  if (!match) {
    throw new Error(`Could not compare ${output} with its source.`);
  }

  return Number(match[1]);
}

/** Returns the smallest encode that is similar enough, or the best-quality one. */
async function findBestEncode(source, tempFolder, { video, audio }) {
  const filters = [];

  if (Math.max(video.width, video.height) > maxSide) {
    filters.push(
      `scale=${maxSide}:${maxSide}:force_original_aspect_ratio=decrease`,
    );
  }

  // H.264 needs even dimensions and browsers expect standard colour range.
  filters.push("scale=trunc(iw/2)*2:trunc(ih/2)*2:out_range=tv");
  filters.push("format=yuv420p");

  const filter = filters.join(",");
  let best = null;

  for (const crf of qualityLevels) {
    const output = path.join(tempFolder, `${crf}.mp4`);
    await encode(source, output, crf, filter, audio);
    const similarity = await measureSimilarity(output, source, filter);

    if (best && similarity < minSimilarity) {
      break;
    }

    const { size } = await fs.stat(output);
    best = { output, crf, similarity, size };

    if (similarity < minSimilarity) {
      break;
    }
  }

  return best;
}

async function replaceVideo(source, encoded) {
  const folder = path.dirname(source);
  const sourceName = path.basename(source);
  const outputName = `${path.parse(source).name}.mp4`;
  const originalPath = path.join(
    originalRoot,
    path.relative(assetRoot, folder),
    sourceName,
  );
  const metadataPath = path.join(folder, "data.json");
  const metadata = JSON.parse(await fs.readFile(metadataPath, "utf8"));
  const item = metadata.find((entry) => entry.fileName === sourceName);

  if (!item) {
    throw new Error(`Missing entry for ${sourceName} in ${metadataPath}.`);
  }

  await fs.mkdir(path.dirname(originalPath), { recursive: true });
  await fs.copyFile(source, originalPath, fs.constants.COPYFILE_EXCL);
  await fs.copyFile(encoded, path.join(folder, outputName));

  if (outputName !== sourceName) {
    item.fileName = outputName;
    await fs.writeFile(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
    await fs.unlink(source);
  }
}

async function main() {
  await run(ffmpegPath, ["-version"]).catch(() => {
    throw new Error(
      "ffmpeg was not found. Install it, or set FFMPEG_PATH to its location.",
    );
  });

  // A video with a source in originals/ has already been compressed.
  const finished = new Set(
    (await listVideos(originalRoot)).map((file) => stem(file)),
  );
  const tempFolder = await fs.mkdtemp(path.join(os.tmpdir(), "videos-"));

  try {
    for (const source of await listVideos(assetRoot)) {
      const label = path.relative(assetRoot, source);

      if (
        finished.has(stem(source)) ||
        (nameFilters.length > 0 &&
          !nameFilters.some((name) => label.includes(name)))
      ) {
        continue;
      }

      const streams = await probe(source);

      if (
        ["arib-std-b67", "smpte2084"].includes(streams.video.color_transfer)
      ) {
        console.log(`${label}: skipped, export it without HDR first`);
        continue;
      }

      const { size: before } = await fs.stat(source);
      const best = await findBestEncode(source, tempFolder, streams);
      const saving = 1 - best.size / before;
      const playsEverywhere =
        path.extname(source).toLowerCase() === ".mp4" &&
        streams.video.codec_name === "h264" &&
        streams.video.pix_fmt === "yuv420p";
      const shouldReplace = !playsEverywhere || saving >= minSaving;

      console.log(
        `${label}: ${megabytes(before)} -> ${megabytes(best.size)} (CRF ${best.crf}, similarity ${best.similarity.toFixed(3)})${shouldReplace ? "" : ", kept as is"}`,
      );

      if (shouldReplace && !dryRun) {
        await replaceVideo(source, best.output);
      }
    }
  } finally {
    await fs.rm(tempFolder, { recursive: true, force: true });
  }
}

await main();
