import { AssetGallery } from "@/components/gallery/AssetGallery";
import { type AssetCategory, getAssets } from "@/lib/assets";

type PortfolioPageProps = {
  category?: AssetCategory;
};

export async function PortfolioPage({ category }: PortfolioPageProps) {
  const assets = await getAssets(category);

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <AssetGallery assets={assets} activePage={category ?? "home"} />
    </main>
  );
}
