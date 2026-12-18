// Eventos de la web. Van a tres lugares, y si ninguno está cargado no hace nada:
// - a GA4 directo (gtag), cuando está el ID de medición en site.analytics.ga4;
// - al dataLayer de Google Tag Manager como { event: nombre, ...datos }, para usarlos como activadores;
// - a Microsoft Clarity como evento, para filtrar grabaciones.
// Nombres y parámetros: ver docs/medicion.md.
type Params = Record<string, string | number | undefined>

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Params) => void
    dataLayer?: Record<string, unknown>[]
    clarity?: (command: "event", name: string) => void
  }
}

export function track(name: string, params: Params = {}) {
  if (typeof window === "undefined") return
  window.gtag?.("event", name, params)
  window.dataLayer?.push({ event: name, ...params })
  // En Clarity el evento sirve para filtrar grabaciones (por ejemplo, las sesiones que mandaron el formulario).
  window.clarity?.("event", name)
}
