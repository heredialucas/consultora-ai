import "server-only"
import { createSign } from "node:crypto"

// Escribe filas en la planilla de leads ("Nodo IA · Leads" en Drive) con la API de Google Sheets y una cuenta de servicio.
// Variables en Vercel (solo servidor):
//   GOOGLE_SERVICE_ACCOUNT_EMAIL  el mail de la cuenta de servicio (…@….iam.gserviceaccount.com)
//   GOOGLE_PRIVATE_KEY            la private_key del JSON de la cuenta, con sus saltos de línea
//   LEADS_SHEET_ID                opcional; si falta se usa la planilla de abajo
// La planilla tiene que estar compartida con el mail de la cuenta de servicio como Editor.
const DEFAULT_SHEET_ID = "1mGiSccMZX9_b2ZngurqNmkPIgAcFV0ubZRwtRuL8NQY"
const SCOPE = "https://www.googleapis.com/auth/spreadsheets"

let cached: { token: string; exp: number } | null = null

export function sheetsConfigured() {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY)
}

const b64url = (v: string | Buffer) => Buffer.from(v).toString("base64url")

async function accessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  if (cached && cached.exp - 60 > now) return cached.token

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!.trim()
  // En Vercel la clave suele quedar con "\n" escritos como texto: se pasan a saltos reales.
  const key = process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n").replace(/^"|"$/g, "")

  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))
  const claims = b64url(
    JSON.stringify({ iss: email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }),
  )
  const signer = createSign("RSA-SHA256")
  signer.update(`${header}.${claims}`)
  const jwt = `${header}.${claims}.${b64url(signer.sign(key))}`

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
    signal: AbortSignal.timeout(8000),
  })
  const data = (await res.json().catch(() => null)) as { access_token?: string; expires_in?: number; error?: string } | null
  if (!res.ok || !data?.access_token) throw new Error(`token ${res.status} ${data?.error ?? ""}`.trim())
  cached = { token: data.access_token, exp: now + (data.expires_in ?? 3600) }
  return cached.token
}

// Texto plano y corto. Si empieza con = + - @ se le antepone ' para que la planilla no lo tome como fórmula.
const clean = (v: unknown) => {
  const s = String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 300)
  return /^[=+\-@]/.test(s) ? `'${s}` : s
}

// Fecha y hora de Tucumán, en el formato que la planilla en español entiende como fecha.
const fecha = () =>
  new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Tucuman",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .replace(",", "")

/** Agrega una fila a la pestaña siguiendo los encabezados de la fila 1, así se pueden mover columnas sin tocar código. */
export async function appendRow(tab: string, row: Record<string, string>): Promise<void> {
  const id = process.env.LEADS_SHEET_ID?.trim() || DEFAULT_SHEET_ID
  const token = await accessToken()
  const auth = { Authorization: `Bearer ${token}` }
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${id}/values`

  const head = await fetch(`${base}/${encodeURIComponent(`${tab}!1:1`)}`, { headers: auth, signal: AbortSignal.timeout(8000) })
  if (!head.ok) throw new Error(`encabezados ${head.status}`)
  const headers = (((await head.json()) as { values?: string[][] }).values?.[0] ?? []).map(String)
  if (!headers.length) throw new Error("la pestaña no tiene encabezados")

  const values = [headers.map((h) => (h === "Fecha" ? fecha() : clean(row[h])))]
  const res = await fetch(
    `${base}/${encodeURIComponent(`${tab}!A1`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ values }),
      signal: AbortSignal.timeout(8000),
    },
  )
  if (!res.ok) throw new Error(`append ${res.status}`)
}
