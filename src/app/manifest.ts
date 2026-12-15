import type { MetadataRoute } from "next"
import { site } from "@/config/site"

// Datos para cuando alguien guarda la web en la pantalla de inicio del celular.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} · ${site.tagline.es}`,
    short_name: site.shortName,
    description: "Automatizaciones con IA y software a medida.",
    start_url: "/es",
    display: "standalone",
    background_color: "#f4efe4",
    theme_color: "#111111",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
