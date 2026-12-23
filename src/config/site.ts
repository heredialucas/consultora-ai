// Marca, dominio y contacto. El logo y los íconos están en public/brand y src/app (icon.svg, apple-icon.png, favicon.ico).
export const site = {
  name: "Alejo & Lucas",
  shortName: "A&L",
  tagline: { es: "Consultora de IA", en: "AI consultancy" },
  // metadataBase, hreflang, sitemap y robots salen de acá.
  domain: "www.alejorojas.com",
  contact: {
    email: "hlucasdev@gmail.com",
    // Número en formato internacional sin "+" ni espacios (54 9 + característica + número). Vacío = se oculta el botón.
    whatsapp: "5493816483196",
    // Link público de la agenda de citas de Google Calendar. Vacío = no se muestra el botón "Agendar".
    booking: "",
  },
  // IDs públicos de Google (van igual en el HTML de la página). Vacío = no se carga.
  analytics: {
    // Contenedor de Google Tag Manager.
    gtm: "GTM-TPXBN4TQ",
    // Proyecto de Microsoft Clarity (mapas de calor y grabaciones de sesión).
    clarity: "ztmeg0upf5",
    // ID de medición de GA4 (G-XXXX). Con él, los eventos de la web llegan a Analytics con todos sus datos
    // sin configurar nada en Tag Manager. Si en cambio ponen la etiqueta de GA4 dentro de Tag Manager, dejarlo vacío
    // para no contar todo dos veces.
    ga4: "G-LVLWE7C5R9",
    // ID del píxel de Meta (solo números), para medir visitas y leads de anuncios de Facebook e Instagram.
    // Vacío = no se carga. Una variable de Vercel (NEXT_PUBLIC_META_PIXEL_ID) lo puede pisar.
    metaPixel: "",
  },
} as const

export const siteUrl = `https://${site.domain}`
