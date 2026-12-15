"use client"

import { useRef } from "react"
import { useI18n } from "@/dictionaries/provider"
import { gsap, useGSAP } from "@/lib/gsap"
import Reveal from "./Reveal"

// Tarjetas apiladas (sticky stacking): cada servicio se fija arriba y la siguiente lo tapa,
// mientras el anterior se achica levemente. Sticky lo resuelve CSS; GSAP solo escala con scrub.
const TONES = [
  "bg-[#ebe4d6] text-ink",
  "bg-[#e0d6c3] text-ink",
  "bg-[#d4c8b1] text-ink",
  "bg-ink text-paper",
]

export default function Services() {
  const { services: dict } = useI18n().dict
  const list = useRef<HTMLOListElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".svc", list.current)
        items.slice(0, -1).forEach((item, i) => {
          gsap.to(item.querySelector(".svc-card"), {
            scale: 0.92,
            transformOrigin: "50% 0%",
            ease: "none",
            scrollTrigger: { trigger: items[i + 1], start: "top bottom", end: "top 20%", scrub: true },
          })
        })
      })
    },
    { scope: list },
  )

  return (
    <section id="servicios" data-track-view="section" data-track-id="servicios" className="px-[clamp(12px,3vw,48px)] pb-[16vh] pt-[clamp(96px,16vh,180px)]">
      <Reveal className="mx-auto mb-[clamp(48px,8vh,96px)] max-w-6xl text-center">
        <p className="fade-up font-display text-lg uppercase tracking-wide">✦ {dict.eyebrow}</p>
        <h2 className="fade-up mt-3 font-display text-[clamp(3.5rem,11vw,10rem)] uppercase leading-[0.82]" style={{ transitionDelay: "0.08s" }}>
          {dict.title}
        </h2>
        <p className="fade-up mt-5 text-ink/70" style={{ transitionDelay: "0.16s" }}>{dict.lede}</p>
      </Reveal>

      <ol ref={list} className="mx-auto max-w-6xl">
        {dict.items.map((s, i) => (
          <li key={i} className="svc sticky mb-[6vh] last:mb-0" style={{ top: `calc(clamp(88px, 12vh, 128px) + ${i * 22}px)` }}>
            <article data-track-view="service" data-track-id={`servicio-${i + 1}`} data-nav-dark={TONES[i % TONES.length].includes("bg-ink") || undefined} className={`svc-card grid min-h-[clamp(300px,52vh,480px)] gap-8 rounded-[clamp(18px,2vw,32px)] p-[clamp(24px,4vw,64px)] md:grid-cols-[1fr_1.4fr] ${TONES[i % TONES.length]}`}>
              <div className="flex flex-col justify-between gap-6">
                <span className="font-display text-[clamp(1rem,1.3vw,1.25rem)] uppercase tracking-wide opacity-80">
                  {String(i + 1).padStart(2, "0")} / {String(dict.items.length).padStart(2, "0")}
                </span>
                <h3 className="font-display text-[clamp(2.6rem,6vw,5.75rem)] uppercase leading-[0.85]">{s.title}</h3>
              </div>
              <div className="flex flex-col justify-between gap-8 md:pl-[8%]">
                <p className="max-w-md text-[clamp(1.05rem,1.5vw,1.4rem)] leading-snug opacity-80">{s.text}</p>
                <ul className="flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <li key={t} className="rounded-full border border-current/25 px-4 py-2 text-sm">{t}</li>
                  ))}
                </ul>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}
