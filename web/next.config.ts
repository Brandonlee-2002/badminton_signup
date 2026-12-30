import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // libSQL ships a native module, so Node should load it instead of the bundler.
  serverExternalPackages: ["@libsql/client"],
};

export default nextConfig;
