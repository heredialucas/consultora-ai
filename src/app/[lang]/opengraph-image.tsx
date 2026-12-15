import { ImageResponse } from "next/og"
import { getDictionary, hasLocale, locales } from "@/dictionaries"
import { site } from "@/config/site"
import { logoPaperSvg } from "@/config/brandLogo"

// Imagen que aparece al compartir el link en WhatsApp, LinkedIn o Instagram.
export const alt = "Alejo & Lucas — Consultora de inteligencia artificial"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const { hero, meta } = await getDictionary(hasLocale(lang) ? lang : "es")
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logoPaperSvg).toString("base64")}`
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#111111", color: "#f4efe4" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, letterSpacing: 6, textTransform: "uppercase" }}>
          <img src={logoSrc} alt={site.name} width={341} height={50} />
          <span style={{ opacity: 0.7 }}>{hero.sideRight.replace("\n", " ")}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 100, fontWeight: 800, lineHeight: 1, textTransform: "uppercase" }}>
          <span>{hero.titleTop}</span>
          <span style={{ color: "#25d366" }}>{hero.titleBottom}</span>
        </div>
        <div style={{ display: "flex", fontSize: 30, opacity: 0.75, maxWidth: 950 }}>{meta.description}</div>
      </div>
    ),
    size,
  )
}
