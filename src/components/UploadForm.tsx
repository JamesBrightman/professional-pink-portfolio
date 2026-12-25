"use client";

import { type FormEvent, useState } from "react";
import type { AssetMetadata } from "@/lib/assets";

type UploadFormProps = {
  folderOptions: string[];
};

// TypeScript does not include this Chrome and Edge feature yet.
type DirectoryPickerWindow = Window & {
  showDirectoryPicker?: (options: {
    mode: "readwrite";
  }) => Promise<FileSystemDirectoryHandle>;
};

const localUploadHelperUrl = process.env.NEXT_PUBLIC_LOCAL_UPLOAD_HELPER_URL;
const THUMBNAIL_MAX_WIDTH = 420;
const labelClassName = "grid gap-2 text-sm font-medium text-[#121826]";
const fieldClassName =
  "rounded-md border border-[#d8e1ec] bg-white px-3 py-2 text-[#121826] outline-none transition placeholder:text-[#7a7f88] focus:border-[#c8d4e2]";

async function getDirectoryHandle(
  root: FileSystemDirectoryHandle,
  segments: string[],
  create = false,
) {
  let current = root;

  for (const segment of segments) {
    current = await current.getDirectoryHandle(segment, { create });
  }

  return current;
}

async function readFile(
  directory: FileSystemDirectoryHandle,
  fileName: string,
) {
  try {
    return await (await directory.getFileHandle(fileName)).getFile();
  } catch {
    return null;
  }
}

async function writeFile(
  directory: FileSystemDirectoryHandle,
  fileName: string,
  data: BlobPart,
) {
  const file = await directory.getFileHandle(fileName, { create: true });
  const writable = await file.createWritable();
  await writable.write(data);
  await writable.close();
}

function isGif(file: File) {
  return file.type === "image/gif" || /\.gif$/i.test(file.name);
}

async function convertInBrowser(file: File, maxWidth?: number) {
  const image = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(image.width, maxWidth ?? image.width);
  canvas.height = Math.round(image.height * (canvas.width / image.width));
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/webp", maxWidth ? 0.76 : 0.9);
  });

  if (!blob) {
    throw new Error("Failed to convert the image to webp");
  }

  return blob;
}

async function convertWithLocalHelper(file: File, maxWidth?: number) {
  const formData = new FormData();
  formData.append("file", file);

  if (maxWidth) {
    formData.append("maxWidth", String(maxWidth));
  }

  const response = await fetch(`${localUploadHelperUrl}/convert`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;

    throw new Error(result?.error || "Local conversion failed.");
  }

  return response.blob();
}

async function convertToWebp(file: File, maxWidth?: number) {
  if (file.type === "image/webp" && !maxWidth) {
    return file;
  }

  if (localUploadHelperUrl) {
    try {
      return await convertWithLocalHelper(file, maxWidth);
    } catch (error) {
      if (isGif(file)) {
        throw error;
      }
    }
  }

  if (isGif(file)) {
    throw new Error(
      "Animated GIF conversion requires the local upload helper. Use npm run dev or npm run start.",
    );
  }

  return convertInBrowser(file, maxWidth);
}

async function addAsset(
  repoRoot: FileSystemDirectoryHandle,
  folder: string,
  file: File,
  details: Omit<AssetMetadata, "fileName">,
) {
  const assets = await getDirectoryHandle(repoRoot, [
    "public",
    "assets",
    folder,
  ]);
  const thumbnails = await getDirectoryHandle(
    repoRoot,
    ["public", "assets-thumbs", folder],
    true,
  );
  const originals = await getDirectoryHandle(repoRoot, ["originals"], true);
  const fileName = `${file.name.replace(/(?<=.)\.[^.]*$/, "")}.webp`;

  if (await readFile(assets, fileName)) {
    throw new Error(
      "An asset with that name already exists in the selected folder.",
    );
  }

  if (await readFile(originals, file.name)) {
    throw new Error(
      "An original file with that name already exists in originals.",
    );
  }

  const metadataFile = await readFile(assets, "data.json");
  const metadata = JSON.parse(
    (await metadataFile?.text()) ?? "[]",
  ) as AssetMetadata[];

  if (!Array.isArray(metadata)) {
    throw new Error("data.json must contain an array of asset entries.");
  }

  if (metadata.some((item) => item.fileName === fileName)) {
    throw new Error("Metadata already exists for that asset file.");
  }

  const asset = await convertToWebp(file);
  const thumbnail = await convertToWebp(file, THUMBNAIL_MAX_WIDTH);

  await writeFile(originals, file.name, file);
  await writeFile(assets, fileName, asset);
  await writeFile(thumbnails, fileName, thumbnail);
  await writeFile(
    assets,
    "data.json",
    `${JSON.stringify([...metadata, { fileName, ...details }], null, 2)}\n`,
  );

  return fileName;
}

export function UploadForm({ folderOptions }: UploadFormProps) {
  const [repoRoot, setRepoRoot] = useState<FileSystemDirectoryHandle | null>(
    null,
  );
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handlePickRepoRoot() {
    setError("");
    setStatus("");

    const pickerWindow = window as DirectoryPickerWindow;

    if (!pickerWindow.showDirectoryPicker) {
      setError(
        "This browser does not support local repo access. Use Chrome or Edge.",
      );
      return;
    }

    try {
      const handle = await pickerWindow.showDirectoryPicker({
        mode: "readwrite",
      });

      await getDirectoryHandle(handle, ["public", "assets"]);
      setRepoRoot(handle);
    } catch (selectionError) {
      if (
        selectionError instanceof DOMException &&
        selectionError.name === "AbortError"
      ) {
        return;
      }

      setRepoRoot(null);
      setError(
        "Select the root folder of this repo so the uploader can update public/assets.",
      );
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");

    if (!repoRoot) {
      setError("Pick the repo root folder first.");
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const getText = (name: string) => String(formData.get(name) ?? "").trim();
    const folder = getText("folder");
    const title = getText("title");
    const description = getText("description");
    const date = getText("date");
    const file = formData.get("file");

    if (!title) {
      setError("Folder, date and title are required.");
      return;
    }

    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      setError("Only image uploads are supported.");
      return;
    }

    setIsSubmitting(true);

    try {
      const fileName = await addAsset(repoRoot, folder, file, {
        title,
        ...(description ? { description } : {}),
        date,
      });

      setStatus(
        `Added ${fileName} to ${folder} as ${isGif(file) ? "animated webp" : "webp"}, wrote a ${THUMBNAIL_MAX_WIDTH}px thumbnail, and copied ${file.name} into originals.`,
      );
      form.reset();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Upload failed.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-6">
      <div className="rounded-2xl border border-[#d8e1ec] bg-white/80 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5b6270]">
          Repo access
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#5b6270]">
            {repoRoot
              ? `Connected to ${repoRoot.name}`
              : "Select the root folder of this repo."}
          </p>
          <button
            type="button"
            onClick={handlePickRepoRoot}
            className="rounded-full border border-[#d8e1ec] bg-white px-4 py-2 text-sm text-[#121826] transition hover:bg-[#f8fafc]"
          >
            {repoRoot ? "Change repo root" : "Choose repo root"}
          </button>
        </div>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <label className={labelClassName}>
          Folder
          <select name="folder" required className={fieldClassName}>
            {folderOptions.map((folder) => (
              <option key={folder}>{folder}</option>
            ))}
          </select>
        </label>

        <label className={labelClassName}>
          Image
          <input
            name="file"
            type="file"
            accept="image/*"
            required
            className="rounded-md border border-[#d8e1ec] bg-white px-3 py-2 text-[#121826] file:mr-4 file:rounded-full file:border-0 file:bg-[#f326a8] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[#e01d99]"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className={labelClassName}>
            Date
            <input
              name="date"
              type="date"
              required
              className={fieldClassName}
            />
          </label>

          <label className={labelClassName}>
            Title
            <input
              name="title"
              type="text"
              required
              placeholder="Shown on hover and full screen"
              className={fieldClassName}
            />
          </label>
        </div>

        <label className={labelClassName}>
          Description (optional)
          <textarea
            name="description"
            rows={5}
            placeholder="Write-up shown when the piece is open full screen"
            className={fieldClassName}
          />
        </label>

        {error ? (
          <div
            role="alert"
            className="rounded-md border border-[#fecdd3] bg-[#fff1f2] px-4 py-3 text-sm text-[#9f1239]"
          >
            {error}
          </div>
        ) : null}

        {status ? (
          <div
            role="status"
            className="rounded-md border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm text-[#166534]"
          >
            {status}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-fit rounded-full bg-[#f326a8] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#e01d99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Adding..." : "Add locally"}
        </button>
      </form>
    </div>
  );
}
