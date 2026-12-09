import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Les photos produits sont lues côté serveur pour l'IA « Mon salon »
  outputFileTracingIncludes: {
    "/api/stage": ["./public/products/**/*"],
    "/api/visual/[slug]/[finish]": ["./public/products/**/*"],
  },
};

export default nextConfig;
