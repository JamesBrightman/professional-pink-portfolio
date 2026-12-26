"use client";
import { useCallback, useMemo } from "react";
import {
  AutoSizer,
  CellMeasurer,
  CellMeasurerCache,
  createMasonryCellPositioner,
  Masonry,
  type MasonryCellProps,
} from "react-virtualized";
import type { AssetFile } from "@/lib/assets";
import { MasonryMediaCard } from "@/components/gallery/MasonryMediaCard";

const GUTTER = 16;
const EDGE_PADDING = 16;
const OVERSCAN_PX = 320;

type GridProps = {
  assets: AssetFile[];
  onOpen: (asset: AssetFile) => void;
};

function getColumnCount(width: number) {
  if (width >= 1440) return 6;
  if (width >= 1200) return 5;
  if (width >= 900) return 4;
  if (width >= 640) return 3;

  return 2;
}

function MasonryContent({
  assets,
  height,
  onOpen,
  width,
}: GridProps & { height: number; width: number }) {
  const contentWidth = Math.max(0, width - EDGE_PADDING * 2);
  const columnCount = getColumnCount(contentWidth);
  const columnWidth = Math.max(
    140,
    Math.floor((contentWidth - GUTTER * (columnCount - 1)) / columnCount),
  );
  const keyMapper = useCallback(
    (index: number) => assets[index]?.src ?? index,
    [assets],
  );
  const cache = useMemo(() => {
    const [first] = assets;

    return new CellMeasurerCache({
      defaultHeight: first
        ? Math.max(180, Math.round((first.height / first.width) * columnWidth))
        : 220,
      defaultWidth: columnWidth,
      fixedWidth: true,
      keyMapper,
    });
  }, [assets, columnWidth, keyMapper]);
  const positioner = useMemo(
    () =>
      createMasonryCellPositioner({
        cellMeasurerCache: cache,
        columnCount,
        columnWidth,
        spacer: GUTTER,
      }),
    [cache, columnCount, columnWidth],
  );
  const cellRenderer = useCallback(
    ({ index, key, parent, style }: MasonryCellProps) => {
      const asset = assets[index];

      return asset ? (
        <CellMeasurer cache={cache} index={index} key={key} parent={parent}>
          {({ registerChild }) => (
            <div ref={registerChild} style={{ ...style, width: columnWidth }}>
              <MasonryMediaCard asset={asset} onOpen={onOpen} />
            </div>
          )}
        </CellMeasurer>
      ) : null;
    },
    [assets, cache, columnWidth, onOpen],
  );

  return (
    <Masonry
      autoHeight={false}
      className="masonry-scroll-shell"
      // The layout depends on the width, so start again when it changes.
      key={width}
      cellCount={assets.length}
      cellMeasurerCache={cache}
      cellPositioner={positioner}
      cellRenderer={cellRenderer}
      height={height}
      keyMapper={keyMapper}
      overscanByPixels={OVERSCAN_PX}
      style={{ scrollbarGutter: "stable" }}
      width={width}
    />
  );
}

export function VirtualizedMasonryGrid(props: GridProps) {
  return (
    <>
      <div className="-mx-4 min-h-0 flex-1 w-[calc(100%+2rem)]">
        <AutoSizer>
          {({ height, width }) =>
            width > 0 && height > 0 ? (
              <MasonryContent {...props} height={height} width={width} />
            ) : null
          }
        </AutoSizer>
      </div>
      <style jsx global>{`
        .masonry-scroll-shell .ReactVirtualized__Masonry__innerScrollContainer {
          width: calc(100% - ${EDGE_PADDING * 2}px);
          max-width: calc(100% - ${EDGE_PADDING * 2}px);
          margin-left: ${EDGE_PADDING}px;
          margin-bottom: 5rem;
          overflow: visible !important;
        }
      `}</style>
    </>
  );
}
