import { withBasePath } from "@/lib/publicPath";

export function HomeIcon() {
  return (
    <img
      aria-hidden="true"
      src={withBasePath("/home-icon.png")}
      alt=""
      className="h-8 w-8 object-contain"
    />
  );
}
