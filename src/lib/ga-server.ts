import "server-only"
import { cookies } from "next/headers"
import { site } from "@/config/site"

// Manda un evento a GA4 desde el servidor (Measurement Protocol). Sirve para contar cada lead aunque el
// navegador de la persona bloquee Google Analytics (bloqueadores de anuncios, navegadores con privacidad
// estricta o el navegador interno de Instagram): el lead se guarda en el servidor, así que se cuenta ahí.
// Necesita GA4_API_SECRET en Vercel (GA4 → Administrar → Flujos de datos → Web → Secretos de la API del
// Measurement Protocol). Sin esa variable no hace nada.
export async function sendServerEvent(name: string, params: Record<string, string | number>) {
  const secret = process.env.GA4_API_SECRET
  const measurementId = process.env.NEXT_PUBLIC_GA_ID || site.analytics.ga4
  if (!secret || !measurementId) return

  const jar = await cookies()
  // Cookie _ga = "GA1.1.<id>.<fecha>": el client_id es "<id>.<fecha>". Sin cookie (GA bloqueado) se usa uno nuevo,
  // y el lead igual se cuenta, aunque sin saber de qué fuente vino.
  const ga = jar.get("_ga")?.value.split(".")
  const clientId = ga && ga.length >= 4 ? `${ga[2]}.${ga[3]}` : `${Math.floor(Math.random() * 1e10)}.${Math.floor(Date.now() / 1000)}`
  // Cookie de la sesión (_ga_<id>): con su session_id el evento se suma a la visita que ya estaba abierta.
  const sessionCookie = jar.get(`_ga_${measurementId.replace(/^G-/, "")}`)?.value ?? ""
  const sessionId = sessionCookie.match(/^GS1\.\d\.(\d+)/)?.[1] ?? sessionCookie.match(/^GS2\.\d\.s(\d+)/)?.[1]

  try {
    const res = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurementId)}&api_secret=${encodeURIComponent(secret)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          events: [{ name, params: { ...params, engagement_time_msec: 1, ...(sessionId ? { session_id: sessionId } : {}) } }],
        }),
        signal: AbortSignal.timeout(3000),
      },
    )
    if (!res.ok) console.warn("[ga] GA4 no recibió el evento", name, res.status)
  } catch (err) {
    console.warn("[ga] No se pudo mandar el evento a GA4", name, err instanceof Error ? err.message : err)
  }
}
