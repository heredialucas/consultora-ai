"use client"

import { useEffect } from "react"

type Props = {
  url: string
  /** WhatsApp reemplaza esta página en el historial, así "atrás" vuelve a la web y no abre de nuevo. */
  replace: boolean
  home: string
  texts: { title: string; fallback: string; back: string }
}

// Espera a que Vercel Web Analytics registre la visita y recién ahí abre el destino.
export default function GoTo({ url, replace, home, texts }: Props) {
  useEffect(() => {
    document.documentElement.classList.remove("is-loading")
    let done = false
    const go = () => {
      if (done) return
      done = true
      if (replace) window.location.replace(url)
      else window.location.href = url
    }
    const max = window.setTimeout(go, 1500)
    const script = document.querySelector<HTMLScriptElement>('script[src*="/_vercel/insights/script.js"]')
    const onLoad = () => window.setTimeout(go, 400)
    script?.addEventListener("load", onLoad)
    return () => {
      window.clearTimeout(max)
      script?.removeEventListener("load", onLoad)
    }
  }, [url, replace])

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-paper px-6 text-center text-ink">
      <p className="font-display text-[clamp(2.5rem,8vw,5rem)] uppercase leading-none">{texts.title}</p>
      <a href={url} className="rounded-full border border-ink/30 px-8 py-4 text-sm uppercase tracking-[0.2em] hover:bg-ink hover:text-paper">
        {texts.fallback}
      </a>
      <a href={home} className="text-sm text-ink/60 underline-offset-4 hover:underline">{texts.back}</a>
    </main>
  )
}
