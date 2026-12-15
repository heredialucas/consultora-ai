"use client"

import { useEffect, useRef } from "react"

function sync(v: HTMLVideoElement, play: boolean) {
  if (play) v.play().catch(() => {})
  else v.pause()
}

type Props = {
  src: string
  poster: string
  /** Si se pasa, solo reproduce cuando es true (además de estar en pantalla). */
  active?: boolean
  /** Color de la barra de progreso. */
  accent?: string
  className?: string
}

// Loop mudo hecho con HyperFrames (videos/<id>/), dentro de un marco oscuro tipo pantalla con
// una barra de progreso fina: se nota que es un video sin agregar botones.
// El video va contenido (object-contain, sin escalar) para que nunca se recorte texto.
// Solo corre mientras está en pantalla; con reduced motion queda el póster.
export default function ProjectVideo({ src, poster, active = true, accent, className = "" }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const visible = useRef(false)
  const activeRef = useRef(active)

  useEffect(() => {
    const v = video.current!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    const tick = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`
      raf = requestAnimationFrame(tick)
    }
    const onPlay = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) }
    const onPause = () => cancelAnimationFrame(raf)
    v.addEventListener("play", onPlay)
    v.addEventListener("pause", onPause)

    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting
      sync(v, !reduce && visible.current && activeRef.current)
    })
    io.observe(v)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      v.removeEventListener("play", onPlay)
      v.removeEventListener("pause", onPause)
    }
  }, [])

  useEffect(() => {
    activeRef.current = active
    if (video.current) sync(video.current, !matchMedia("(prefers-reduced-motion: reduce)").matches && visible.current && active)
  }, [active])

  return (
    <span className={`video-frame ${className}`}>
      <span className="video-screen">
        <video ref={video} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden className="size-full object-contain" />
      </span>
      <span aria-hidden className="video-progress" style={{ color: accent }}>
        <span ref={bar} />
      </span>
    </span>
  )
}
