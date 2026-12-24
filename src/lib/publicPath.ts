const PUBLIC_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Plain <img> tags don't get Next's basePath automatically, unlike <Link>.
export function withBasePath(src: string) {
  return `${PUBLIC_BASE_PATH}${src}`;
}
