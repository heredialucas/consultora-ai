"use client"

import { useEffect, useSyncExternalStore } from "react"
import { LEAD_STORAGE_KEY } from "@/config/leadForm"
import { track } from "@/lib/track"

type Props = { home: string; fallbackWa: string; texts: { title: string; text: string; wa: string; back: string } }

const noop = () => () => {}
const readSaved = () => sessionStorage.getItem(LEAD_STORAGE_KEY)

// El link de WhatsApp con el resumen de sus respuestas, si viene del formulario en esta pestaña.
function savedWa(raw: string | null) {
  try {
    const saved = JSON.parse(raw ?? "null") as { wa?: string } | null
    return saved?.wa?.startsWith("https://wa.me/") ? saved.wa : null
  } catch {
    return null
  }
}

export default function Thanks({ home, fallbackWa, texts }: Props) {
  const wa = savedWa(useSyncExternalStore(noop, readSaved, () => null)) ?? fallbackWa

  useEffect(() => {
    document.documentElement.classList.remove("is-loading")
  }, [])

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-paper px-6 text-center text-ink">
      <p className="font-display text-[clamp(3rem,10vw,6rem)] uppercase leading-none">{texts.title}</p>
      <p className="max-w-md text-lg text-ink/70">{texts.text}</p>
      <a
        href={wa}
        target="_blank"
        rel="noopener"
        onClick={() => track("cta_whatsapp_click", { ubicacion: "gracias" })}
        className="rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper hover:opacity-80"
      >
        {texts.wa}
      </a>
      <a href={home} className="text-sm text-ink/60 underline-offset-4 hover:underline">{texts.back}</a>
    </main>
  )
}
