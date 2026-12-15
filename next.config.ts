import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Fotos del equipo en AVIF (o WebP si el navegador no lo soporta): pesan bastante menos que el JPG.
  images: { formats: ["image/avif", "image/webp"] },
  // Videos y fotos de /public no tienen hash en el nombre: un día de caché en el navegador
  // (y una semana sirviendo la copia guardada mientras se renueva) evita descargarlos en cada visita.
  async headers() {
    return ["/videos/:path*", "/team/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }))
  },
  partialPrefetching: true,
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
