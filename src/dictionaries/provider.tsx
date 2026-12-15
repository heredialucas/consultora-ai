"use client"

import { createContext, useCallback, useContext, useState } from "react"
import { flushSync } from "react-dom"
import { track } from "@/lib/track"
import type { Dictionary, Locale } from "./index"

type Ctx = { locale: Locale; dict: Dictionary; switchLocale: () => void }
const I18nContext = createContext<Ctx | null>(null)

// Cambio de idioma sin recargar: los dos diccionarios ya están en el cliente,
// se reemplaza el texto (con crossfade de View Transitions si el navegador lo soporta) y se actualiza la URL.
export function I18nProvider({ initial, dicts, children }: { initial: Locale; dicts: Record<Locale, Dictionary>; children: React.ReactNode }) {
  const [locale, setLocale] = useState(initial)

  const switchLocale = useCallback(() => {
    const next: Locale = locale === "es" ? "en" : "es"
    track("language_switch", { de: locale, a: next })
    const apply = () => flushSync(() => setLocale(next))
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(apply)
    } else {
      apply()
    }
    window.history.replaceState(null, "", `/${next}${window.location.hash}`)
    document.documentElement.lang = next
    document.title = dicts[next].meta.title
  }, [locale, dicts])

  return <I18nContext.Provider value={{ locale, dict: dicts[locale], switchLocale }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n debe usarse dentro de I18nProvider")
  return ctx
}
