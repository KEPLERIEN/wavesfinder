// frontend/next.config.ts — Configuration Next.js : build standalone, pochettes autorisées, Tailwind via Turbopack
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // standalone : le build contient son propre serveur Node minimal (server.js),
  // c'est ce que copie le Dockerfile, sans node_modules complet
  output: "standalone",
  cacheComponents: true,
  // Obligatoire avec cacheComponents (sinon Next affiche un avertissement au build)
  partialPrefetching: true,
  images: {
    // Seules les pochettes renvoyées par Shazam (CDN Apple) passent par l'optimiseur
    // d'images : une URL arbitraire est refusée (400), le serveur ne sert pas de proxy ouvert
    remotePatterns: [{ protocol: "https", hostname: "**.mzstatic.com", port: "", search: "" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
