import { NextResponse, type NextRequest } from "next/server"
import { match } from "@formatjs/intl-localematcher"
import Negotiator from "negotiator"

const locales = ["es", "en"]
const defaultLocale = "es"

// Sin Accept-Language (robots de Google, vistas previas de WhatsApp/LinkedIn) Negotiator devuelve "*",
// que Intl no acepta y hacía caer la home con un 500. Se descarta "*" y cualquier error cae al idioma por defecto.
function getLocale(request: NextRequest) {
  const languages = new Negotiator({
    headers: { "accept-language": request.headers.get("accept-language") ?? "" },
  })
    .languages()
    .filter((l) => l !== "*")
  try {
    return match(languages, locales, defaultLocale)
  } catch {
    return defaultLocale
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return
  request.nextUrl.pathname = `/${getLocale(request)}${pathname === "/" ? "" : pathname}`
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|team/|videos/|.*\\..*).*)"],
}
