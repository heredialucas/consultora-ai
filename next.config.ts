import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Fotos del equipo en AVIF (o WebP si el navegador no lo soporta): pesan bastante menos que el JPG.
  // Las versiones ya optimizadas quedan guardadas 31 días en la CDN: no se vuelven a generar en cada visita.
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 2678400 },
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
