"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { AssetFile } from "@/lib/assets";
import { AssetLightbox } from "@/components/gallery/AssetLightbox";
import { subscribeToHydration } from "@/components/gallery/galleryUtils";
import type { AssetGalleryProps } from "@/components/gallery/types";
import { VirtualizedMasonryGrid } from "@/components/gallery/VirtualizedMasonryGrid";
import { SiteNav } from "@/components/nav/SiteNav";

export function AssetGallery({ assets, activePage }: AssetGalleryProps) {
  const hasMounted = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const [selectedAsset, setSelectedAsset] = useState<AssetFile | null>(null);
  // history.back() finishes later, so a second close must not go back again.
  const isClosingRef = useRef(false);
  const scrollGalleryToTop = () => {
    const masonryScroller = document.querySelector<HTMLElement>(
      ".masonry-scroll-shell",
    );

    masonryScroller?.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  const closeSelectedAsset = useCallback(() => {
    if (!selectedAsset || isClosingRef.current) {
      return;
    }

    if (window.history.state?.assetLightbox === true) {
      isClosingRef.current = true;
      window.history.back();

      return;
    }

    setSelectedAsset(null);
  }, [selectedAsset]);

  useEffect(() => {
    if (!selectedAsset) {
      return undefined;
    }

    isClosingRef.current = false;

    if (window.history.state?.assetLightbox !== true) {
      window.history.pushState(
        { ...window.history.state, assetLightbox: true },
        "",
      );
    }

    const onPopState = () => {
      setSelectedAsset(null);
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [selectedAsset]);

  useEffect(() => {
    if (!selectedAsset) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSelectedAsset();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [closeSelectedAsset, selectedAsset]);

  return (
    <section className="flex min-h-0 flex-1 flex-col px-4 pt-5">
      <SiteNav
        activePage={activePage}
        onHomeClick={activePage === "home" ? scrollGalleryToTop : undefined}
      />

      {hasMounted ? (
        <VirtualizedMasonryGrid assets={assets} onOpen={setSelectedAsset} />
      ) : (
        <div className="min-h-[60vh]" />
      )}

      {selectedAsset ? (
        <AssetLightbox asset={selectedAsset} onClose={closeSelectedAsset} />
      ) : null}
    </section>
  );
}
