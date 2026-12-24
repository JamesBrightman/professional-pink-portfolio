"use client";
import { useCallback, useMemo } from "react";
import {
  CellMeasurer,
  CellMeasurerCache,
  createMasonryCellPositioner,
  Masonry,
  type MasonryCellProps,
} from "react-virtualized";
import {
  MASONRY_EDGE_PADDING,
  MASONRY_GUTTER,
  MASONRY_OVERSCAN_PX,
} from "@/components/gallery/galleryConstants";
import {
  getAssetHeight,
  getAssetKey,
  getColumnCount,
  getColumnWidth,
} from "@/components/gallery/galleryUtils";
import { MasonryMediaCard } from "@/components/gallery/MasonryMediaCard";
import type { VirtualizedMasonryContentProps } from "@/components/gallery/types";

export function VirtualizedMasonryContent({
  assets,
  height,
  onOpen,
  width,
}: VirtualizedMasonryContentProps) {
  const assetKeys = useMemo(
    () => assets.map((asset, index) => getAssetKey(asset, index)),
    [assets],
  );
  const contentWidth = useMemo(
    () => Math.max(0, width - MASONRY_EDGE_PADDING * 2),
    [width],
  );
  const columnCount = useMemo(
    () => getColumnCount(contentWidth),
    [contentWidth],
  );
  const columnWidth = useMemo(
    () => getColumnWidth(contentWidth, columnCount),
    [columnCount, contentWidth],
  );
  const cache = useMemo(
    () =>
      new CellMeasurerCache({
        defaultHeight:
          assets[0] != null ? getAssetHeight(assets[0], columnWidth) : 220,
        defaultWidth: columnWidth,
        fixedWidth: true,
        keyMapper: (rowIndex) => assetKeys[rowIndex] ?? rowIndex,
      }),
    [assetKeys, assets, columnWidth],
  );
  const positioner = useMemo(
    () =>
      createMasonryCellPositioner({
        cellMeasurerCache: cache,
        columnCount,
        columnWidth,
        spacer: MASONRY_GUTTER,
      }),
    [cache, columnCount, columnWidth],
  );

  const cellRenderer = useCallback(
    ({ index, key, parent, style }: MasonryCellProps) => {
      const asset = assets[index];

      if (!asset) {
        return null;
      }

      return (
        <CellMeasurer cache={cache} index={index} key={key} parent={parent}>
          {({ registerChild }) => (
            <div
              ref={registerChild}
              style={{
                ...style,
                width: columnWidth,
              }}
            >
              <div
                style={{
                  boxSizing: "border-box",
                  width: "100%",
                }}
              >
                <MasonryMediaCard asset={asset} onOpen={onOpen} />
              </div>
            </div>
          )}
        </CellMeasurer>
      );
    },
    [assets, cache, columnWidth, onOpen],
  );

  return (
    <Masonry
      autoHeight={false}
      className="masonry-scroll-shell"
      key={`${width}-${contentWidth}-${columnCount}-${columnWidth}`}
      cellCount={assets.length}
      cellMeasurerCache={cache}
      cellPositioner={positioner}
      cellRenderer={cellRenderer}
      height={height}
      keyMapper={(index) => assetKeys[index] ?? index}
      overscanByPixels={MASONRY_OVERSCAN_PX}
      style={{
        boxSizing: "border-box",
        scrollbarGutter: "stable",
      }}
      width={width}
    />
  );
}
