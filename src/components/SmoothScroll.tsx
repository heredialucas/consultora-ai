"use client"

import { useEffect, useRef } from "react"
import { ReactLenis, useLenis, type LenisRef } from "lenis/react"
import { gsap, ScrollTrigger } from "@/lib/gsap"

function SyncScrollTrigger() {
  useLenis(ScrollTrigger.update)
  return null
}

// Integración oficial Lenis + GSAP: un solo loop (gsap.ticker) para scroll y animaciones.
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(update)
  }, [])

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.14, anchors: { duration: 1.4 }, respectReducedMotion: true }}
    >
      <SyncScrollTrigger />
      {children}
    </ReactLenis>
  )
}
