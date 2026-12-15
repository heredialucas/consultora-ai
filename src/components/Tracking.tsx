"use client"

import { useEffect } from "react"
import { track } from "@/lib/track"

const EVENT = { section: "section_view", project: "project_view", service: "service_view" } as const
const PARAM = { section: "seccion", project: "proyecto", service: "servicio" } as const
const DWELL_MS = 2000

// Eventos de interés: una vez por carga de página, cuando una sección, un proyecto o un servicio
// (marcados con data-track-view / data-track-id) queda a la vista 2 segundos, y al bajar el 75%.
export default function Tracking() {
  useEffect(() => {
    const seen = new Set<string>()
    const timers = new Map<Element, number>()

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement
          const kind = el.dataset.trackView as keyof typeof EVENT | undefined
          const id = el.dataset.trackId
          if (!kind || !id || !(kind in EVENT)) continue
          const key = `${kind}:${id}`
          if (e.isIntersecting && !seen.has(key)) {
            timers.set(el, window.setTimeout(() => {
              seen.add(key)
              track(EVENT[kind], { [PARAM[kind]]: id, idioma: document.documentElement.lang })
            }, DWELL_MS))
          } else {
            window.clearTimeout(timers.get(el))
            timers.delete(el)
          }
        }
      },
      { threshold: 0.4 },
    )
    document.querySelectorAll("[data-track-view]").forEach((el) => io.observe(el))

    let scrolled = false
    const onScroll = () => {
      if (scrolled) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 0 && window.scrollY / max >= 0.75) {
        scrolled = true
        track("scroll_75", { idioma: document.documentElement.lang })
        window.removeEventListener("scroll", onScroll)
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      io.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  return null
}
