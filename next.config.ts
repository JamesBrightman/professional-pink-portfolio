import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "true";
// Set by the deploy workflow: the repo path on github.io, or empty on a custom domain.
const staticBasePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Bundling this package would break the path to its binary.
  serverExternalPackages: ["ffprobe-static"],
  ...(isStaticExport
    ? {
        output: "export",
        trailingSlash: true,
        ...(staticBasePath
          ? {
              basePath: staticBasePath,
              assetPrefix: staticBasePath,
            }
          : {}),
        env: {
          NEXT_PUBLIC_BASE_PATH: staticBasePath,
          NEXT_PUBLIC_ENABLE_LOCAL_UPLOAD: "false",
          NEXT_PUBLIC_LOCAL_UPLOAD_HELPER_URL: "",
        },
      }
    : {
        env: {
          NEXT_PUBLIC_BASE_PATH: "",
          NEXT_PUBLIC_ENABLE_LOCAL_UPLOAD: "true",
          NEXT_PUBLIC_LOCAL_UPLOAD_HELPER_URL: "http://127.0.0.1:3210",
        },
      }),
};

export default nextConfig;
