import type { SitePage } from "@/components/nav/SiteNav";
import type { AssetFile } from "@/lib/assets";

export interface AssetGalleryProps {
  assets: AssetFile[];
  activePage: SitePage;
}

export interface MasonryMediaCardProps {
  asset: AssetFile;
  onOpen: (asset: AssetFile) => void;
}

export interface VirtualizedMasonryContentProps {
  assets: AssetFile[];
  height: number;
  onOpen: (asset: AssetFile) => void;
  width: number;
}

export interface VirtualizedMasonryGridProps {
  assets: AssetFile[];
  onOpen: (asset: AssetFile) => void;
}
