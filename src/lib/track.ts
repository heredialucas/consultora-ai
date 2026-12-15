// Eventos de GA4. Si GA no está cargado (sin NEXT_PUBLIC_GA_ID o bloqueado) no hace nada.
// Nombres y parámetros: ver docs/medicion.md.
type Params = Record<string, string | number | undefined>

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Params) => void
  }
}

export function track(name: string, params: Params = {}) {
  if (typeof window === "undefined") return
  window.gtag?.("event", name, params)
}
