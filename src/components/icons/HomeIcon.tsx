import { withBasePath } from "@/lib/publicPath";

// The PNG is white, so use it as a mask and take the colour from the text.
export function HomeIcon() {
  const mask = `url("${withBasePath("/home-icon.png")}") center / contain no-repeat`;

  return (
    <span
      aria-hidden="true"
      className="block h-8 w-8 bg-current"
      style={{ mask, WebkitMask: mask }}
    />
  );
}
