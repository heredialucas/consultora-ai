"use client"

import { useRef } from "react"
import { gsap, useGSAP } from "@/lib/gsap"

// Cursor propio sin latencia: el punto sigue al mouse en el mismo frame y solo la burbuja tiene
// una inercia mínima. Sin estado de React (cero re-renders) y sin mix-blend (más barato de componer).
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useGSAP(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return
    const html = document.documentElement
    html.classList.add("has-cursor")
    const setX = gsap.quickSetter(dot.current, "x", "px")
    const setY = gsap.quickSetter(dot.current, "y", "px")
    const bx = gsap.quickTo(bubble.current, "x", { duration: 0.18, ease: "power3" })
    const by = gsap.quickTo(bubble.current, "y", { duration: 0.18, ease: "power3" })
    let current: Element | null = null

    const move = (e: PointerEvent) => {
      setX(e.clientX)
      setY(e.clientY)
      bx(e.clientX)
      by(e.clientY)
      html.dataset.cursorVisible = "1"
    }
    const over = (e: PointerEvent) => {
      const target = (e.target as Element).closest("[data-cursor-text], a, button")
      if (target === current) return
      current = target
      const text = target?.getAttribute("data-cursor-text") ?? ""
      label.current!.textContent = text
      html.dataset.cursor = target ? (text ? "label" : "hover") : ""
    }
    const leave = () => delete html.dataset.cursorVisible

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerover", over, { passive: true })
    document.addEventListener("pointerleave", leave)
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerover", over)
      document.removeEventListener("pointerleave", leave)
      html.classList.remove("has-cursor")
    }
  })

  return (
    <>
      <div ref={bubble} aria-hidden className="cursor cursor-bubble pointer-events-none fixed left-0 top-0 z-[100]">
        <span ref={label} className="cursor-label font-display text-xl uppercase tracking-wide" />
      </div>
      <div ref={dot} aria-hidden className="cursor cursor-dot pointer-events-none fixed left-0 top-0 z-[101]" />
    </>
  )
}
