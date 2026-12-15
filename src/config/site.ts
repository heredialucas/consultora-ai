// Marca provisoria: cambiar acá nombre, dominio y contacto antes de publicar.
export const site = {
  name: "Nodo IA",
  shortName: "NODO",
  // Hasta tener dominio propio se usa el de Vercel (metadataBase, hreflang, sitemap y robots salen de acá).
  domain: "consultora-ai-two.vercel.app",
  contact: {
    email: "hlucasdev@gmail.com",
    // Número en formato internacional sin "+" ni espacios (54 9 + característica + número). Vacío = se oculta el botón.
    whatsapp: "5493816483196",
  },
} as const

export const siteUrl = `https://${site.domain}`
