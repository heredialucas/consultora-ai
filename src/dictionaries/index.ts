import "server-only"
import es from "./es.json"

export const locales = ["es", "en"] as const
export type Locale = (typeof locales)[number]
export type Dictionary = typeof es

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  es: () => import("./es.json").then((m) => m.default),
  en: () => import("./en.json").then((m) => m.default),
}

export const hasLocale = (locale: string): locale is Locale =>
  (locales as readonly string[]).includes(locale)

export const getDictionary = (locale: Locale) => dictionaries[locale]()
