"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { AssetFile } from "@/lib/assets";
import { AssetLightbox } from "@/components/gallery/AssetLightbox";
import { VirtualizedMasonryGrid } from "@/components/gallery/VirtualizedMasonryGrid";
import { type SitePage, SiteNav } from "@/components/nav/SiteNav";

type AssetGalleryProps = {
  assets: AssetFile[];
  activePage: SitePage;
};

const subscribeToNothing = () => () => {};

function scrollGalleryToTop() {
  document
    .querySelector(".masonry-scroll-shell")
    ?.scrollTo({ top: 0, behavior: "smooth" });
}

export function AssetGallery({ assets, activePage }: AssetGalleryProps) {
  // The grid needs the window size, so it only renders in the browser.
  const isBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [selectedAsset, setSelectedAsset] = useState<AssetFile | null>(null);
  // history.back() finishes later, so a second close must not go back again.
  const isClosingRef = useRef(false);

  // Opening an item adds a history entry, so the browser's back button closes
  // it. Closing it any other way goes back past that entry.
  const closeSelectedAsset = () => {
    if (!isClosingRef.current) {
      isClosingRef.current = true;
      window.history.back();
    }
  };

  useEffect(() => {
    if (!selectedAsset) {
      return;
    }

    isClosingRef.current = false;

    if (!window.history.state?.assetLightbox) {
      window.history.pushState(
        { ...window.history.state, assetLightbox: true },
        "",
      );
    }

    const onPopState = () => setSelectedAsset(null);
    window.addEventListener("popstate", onPopState);

    return () => window.removeEventListener("popstate", onPopState);
  }, [selectedAsset]);

  return (
    <section className="flex min-h-0 flex-1 flex-col px-4 pt-5">
      <SiteNav
        activePage={activePage}
        onHomeClick={activePage === "home" ? scrollGalleryToTop : undefined}
      />

      {isBrowser ? (
        <VirtualizedMasonryGrid assets={assets} onOpen={setSelectedAsset} />
      ) : null}

      {selectedAsset ? (
        <AssetLightbox asset={selectedAsset} onClose={closeSelectedAsset} />
      ) : null}
    </section>
  );
}
