"use client"

import { useEffect, useRef } from "react"
import { gsap } from "@/lib/gsap"

// Barras de progreso: un único callback en gsap.ticker (el mismo loop que mueve Lenis y ScrollTrigger)
// para todos los videos que están corriendo, en vez de un requestAnimationFrame por video.
const playing = new Map<HTMLVideoElement, HTMLSpanElement>()
function tick() {
  playing.forEach((bar, v) => {
    if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`
  })
}
function track(v: HTMLVideoElement, bar: HTMLSpanElement | null, on: boolean) {
  if (on && bar) {
    playing.set(v, bar)
    if (playing.size === 1) gsap.ticker.add(tick)
  } else if (playing.delete(v) && playing.size === 0) {
    gsap.ticker.remove(tick)
  }
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

type Props = {
  src: string
  poster: string
  /** Si se pasa, solo reproduce cuando es true (además de estar en pantalla). */
  active?: boolean
  /** Color de la barra de progreso. */
  accent?: string
  className?: string
  /** No descarga nada hasta que hace falta reproducirlo (videos fuera de la primera pantalla). */
  lazy?: boolean
  /** Espera a que termine la entrada (videos del hero): no compite con la animación inicial. */
  waitIntro?: boolean
}

// Loop mudo hecho con HyperFrames (videos/<id>/), dentro de un marco oscuro tipo pantalla con
// una barra de progreso fina: se nota que es un video sin agregar botones.
// El video va contenido (object-contain, sin escalar) para que nunca se recorte texto.
// Solo corre mientras está en pantalla; con reduced motion queda el póster.
export default function ProjectVideo({ src, poster, active = true, accent, className = "", lazy = false, waitIntro = false }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const visible = useRef(false)
  const activeRef = useRef(active)
  const sync = useRef(() => {})

  useEffect(() => {
    const v = video.current!
    const b = bar.current
    const introDone = () => !waitIntro || document.documentElement.classList.contains("videos-on")
    sync.current = () => {
      if (!reducedMotion() && visible.current && activeRef.current && introDone()) v.play().catch(() => {})
      else v.pause()
    }
    const onPlay = () => track(v, b, true)
    const onPause = () => track(v, b, false)
    v.addEventListener("play", onPlay)
    v.addEventListener("pause", onPause)
    const onIntro = () => sync.current()
    window.addEventListener("intro-done", onIntro)

    // IntersectionObserver nativo (fuera del hilo principal) para play/pause por visibilidad.
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting
      sync.current()
    })
    io.observe(v)
    return () => {
      io.disconnect()
      track(v, b, false)
      window.removeEventListener("intro-done", onIntro)
      v.removeEventListener("play", onPlay)
      v.removeEventListener("pause", onPause)
    }
  }, [waitIntro])

  useEffect(() => {
    activeRef.current = active
    sync.current()
  }, [active])

  return (
    <span className={`video-frame ${className}`}>
      <span className="video-screen">
        <video ref={video} src={src} poster={poster} muted loop playsInline preload={lazy ? "none" : "metadata"} aria-hidden className="size-full object-contain" />
      </span>
      <span aria-hidden className="video-progress" style={{ color: accent }}>
        <span ref={bar} />
      </span>
    </span>
  )
}
