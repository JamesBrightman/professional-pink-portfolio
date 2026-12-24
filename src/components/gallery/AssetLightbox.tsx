"use client";
/* eslint-disable @next/next/no-img-element */
import type { AssetFile } from "@/lib/assets";
import {
  attemptVideoAutoplay,
  formatAssetYear,
} from "@/components/gallery/galleryUtils";
import { CloseIcon } from "@/components/icons/CloseIcon";

const mediaClassName =
  "max-h-[70dvh] max-w-full rounded-[18px] border-2 border-brand object-contain lg:max-h-[calc(100dvh-4rem)] lg:max-w-[calc(100vw-28rem)]";

type AssetLightboxProps = {
  asset: AssetFile;
  onClose: () => void;
};

export function AssetLightbox({ asset, onClose }: AssetLightboxProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
      className="fixed inset-0 z-50 overflow-y-auto bg-white/95"
      onClick={onClose}
    >
      <button
        type="button"
        autoFocus
        aria-label="Close"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        className="fixed right-4 top-4 z-10 rounded-full border-2 border-brand bg-white p-1.5 text-brand transition hover:bg-brand hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        <CloseIcon />
      </button>

      <div className="flex min-h-full items-center justify-center px-4 py-16 lg:py-8">
        <div
          className="flex max-w-full flex-col items-center gap-6 lg:flex-row lg:gap-10"
          onClick={(event) => event.stopPropagation()}
        >
          {asset.kind === "video" ? (
            <video
              ref={attemptVideoAutoplay}
              src={asset.src}
              poster={asset.thumbnailSrc}
              autoPlay
              controls
              loop
              muted
              playsInline
              preload="metadata"
              className={mediaClassName}
            />
          ) : (
            <img
              src={asset.src}
              alt={asset.title}
              decoding="async"
              className={mediaClassName}
            />
          )}

          <div className="w-full max-w-xl lg:w-80 lg:shrink-0">
            <h2 className="text-2xl font-semibold leading-tight text-brand">
              {asset.title}
            </h2>
            <p className="mt-2 text-sm font-medium">
              {formatAssetYear(asset.date)}
            </p>
            {asset.description ? (
              <p className="mt-7 whitespace-pre-line text-base leading-7">
                {asset.description}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
