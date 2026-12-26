"use client";
/* eslint-disable @next/next/no-img-element */
import type { AssetFile } from "@/lib/assets";
import { playMuted } from "@/components/gallery/playMuted";

type MasonryMediaCardProps = {
  asset: AssetFile;
  onOpen: (asset: AssetFile) => void;
};

export function MasonryMediaCard({ asset, onOpen }: MasonryMediaCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(asset)}
      className="group relative block w-full overflow-hidden rounded-[18px] border-2 border-brand bg-white text-left shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
    >
      {asset.kind === "video" ? (
        <video
          ref={playMuted}
          src={asset.src}
          poster={asset.thumbnailSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onCanPlay={(event) => playMuted(event.currentTarget)}
          className="block w-full bg-black object-contain"
          style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
        />
      ) : (
        <img
          src={asset.thumbnailSrc}
          alt={asset.title}
          loading="lazy"
          decoding="async"
          width={asset.width}
          height={asset.height}
          className="block h-auto w-full"
        />
      )}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition duration-200 group-hover:opacity-100">
        <div className="max-w-[80%] text-center text-white">
          <p className="text-sm font-semibold tracking-tight">
            {asset.date.slice(0, 4)}
          </p>
          <p className="mt-1 text-sm leading-5 text-white/90">{asset.title}</p>
        </div>
      </div>
    </button>
  );
}
