"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { useLenis } from "lenis/react"
import { team } from "@/config/team"
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { useI18n } from "@/dictionaries/provider"
import MobileMenu from "./MobileMenu"

const PROPS = ["top", "left", "width", "height", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "columnGap", "borderBottomLeftRadius", "borderBottomRightRadius"] as const

function read(el: HTMLElement) {
  const cs = getComputedStyle(el)
  return Object.fromEntries(PROPS.map((p) => [p, cs[p]]))
}

// Entrada (como la referencia): panel negro a pantalla completa con las dos fotos → se encoge
// y queda como pestaña central del menú, una foto a cada lado. Al scrollear la pestaña se achica.
export default function Header() {
  const { dict: { nav: dict }, switchLocale } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLAnchorElement>(null)
  const lenis = useLenis()
  const lenisRef = useRef(lenis)

  useEffect(() => {
    lenisRef.current = lenis
    if (document.documentElement.classList.contains("is-loading")) lenis?.stop()
  }, [lenis])

  // Sin estado de React: un re-render pisaría las clases que maneja la animación.
  useLenis(({ scroll }) => panel.current?.classList.toggle("is-collapsed", scroll > 40))

  useGSAP(
    () => {
      const html = document.documentElement
      const el = panel.current!
      const finish = () => {
        html.classList.remove("is-loading")
        html.classList.add("is-ready")
        lenisRef.current?.start()
        // Los videos del hero esperan a que termine la entrada (ver ProjectVideo).
        window.dispatchEvent(new Event("intro-done"))
      }
      const dock = () => el.classList.replace("is-intro", "is-docked")

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        dock()
        el.classList.add("is-settled")
        finish()
        return
      }

      gsap
        .timeline({ delay: 0.2 })
        .from(".duo-photo", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "expo.out", stagger: 0.15 })
        .from(".duo-img", { scale: 1.35, duration: 1.8, ease: "expo.out", stagger: 0.15 }, "<")
        .add(() => {
          // Medimos los dos estados con CSS y GSAP interpola entre ellos.
          const from = read(el)
          dock()
          const to = read(el)
          gsap.fromTo(el, from, {
            ...to,
            duration: 1.4,
            ease: "expo.inOut",
            onComplete: () => {
              gsap.set(el, { clearProps: PROPS.join(",") })
              el.classList.add("is-settled")
            },
          })
          gsap.delayedCall(0.9, finish)
        }, "+=0.4")
    },
    { scope: root },
  )

  // Color del menú según lo que pasa por debajo (reemplaza mix-blend-difference, que obligaba a
  // recomponer toda la página en cada frame de scroll). Las superficies oscuras se marcan con
  // data-nav-dark; mientras cruzan la franja del menú, cada ítem (.nav-item) pasa a color papel solo
  // si la superficie está justo debajo de él. Los rects se leen solo al entrar/salir, no por frame.
  useGSAP(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".nav-item"))
    const over = new Set<Element>()
    const sync = () => {
      const zones = [...over].map((el) => el.getBoundingClientRect())
      items.forEach((it) => {
        const r = it.getBoundingClientRect()
        const cx = r.left + r.width / 2
        it.classList.toggle("is-on-dark", zones.some((z) => cx >= z.left && cx <= z.right))
      })
    }
    gsap.utils.toArray<HTMLElement>(document.querySelectorAll("[data-nav-dark]")).forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 64px",
        end: "bottom top",
        onToggle: (st) => {
          if (st.isActive) over.add(el)
          else over.delete(el)
          sync()
        },
      })
    })
  })

  const link = "nav-item hover:opacity-50"

  return (
    <div ref={root}>
      {/* Tinta sobre fondo claro; cada .nav-item pasa a papel sobre superficies oscuras (ver arriba) */}
      <nav className="fade-up on-ready fixed inset-x-0 top-0 z-50 flex items-start justify-between px-[clamp(16px,2.5vw,36px)] pt-7 font-display text-[clamp(1rem,1.4vw,1.35rem)] uppercase tracking-wide">
        <div className="flex gap-6">
          <a href="#proyectos" className={`${link} hidden sm:inline`}>{dict.projects}</a>
          <a href="#servicios" className={`${link} hidden sm:inline`}>{dict.services}</a>
        </div>
        <div className="flex gap-6">
          <a href="#contacto" className={`${link} hidden sm:inline`}>{dict.contact}</a>
          <button type="button" onClick={switchLocale} className={`${link} hidden uppercase sm:inline`}>{dict.switch}</button>
        </div>
      </nav>

      <MobileMenu />

      <a ref={panel} href="#inicio" aria-label={dict.home} className="duo is-intro">
        {team.map((m) => (
          <span key={m.id} className="duo-photo">
            <span className="duo-img">
              <Image src={m.photo} alt={m.name} fill priority sizes="(max-width: 768px) 50vw, 340px" className="object-cover" />
            </span>
          </span>
        ))}
      </a>
    </div>
  )
}
