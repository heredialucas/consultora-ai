"use client"

import { useInView } from "@/hooks/useInView"

/** Agrega `is-inview` al entrar en pantalla para disparar las transiciones CSS de sus hijos. */
export default function Reveal({ children, className = "", as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "article" }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  return (
    <Tag ref={ref} className={`${className} ${inView ? "is-inview" : ""}`}>
      {children}
    </Tag>
  )
}
