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
    // Link público de la agenda de citas de Google Calendar. Vacío = no se muestra el botón "Agendar".
    booking: "https://calendar.app.google/Sgaa9uMCo7ihRjBRA",
  },
} as const

export const siteUrl = `https://${site.domain}`
