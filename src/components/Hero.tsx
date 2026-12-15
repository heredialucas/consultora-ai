"use client"

import { useI18n } from "@/dictionaries/provider"
import ProjectCards from "./ProjectCards"

// Como la referencia: tarjetas en abanico arriba y un título gigante abajo, con dos rótulos a los costados.
// Ocupa exactamente una pantalla: el título siempre se lee y las tarjetas toman el alto que sobra.
export default function Hero() {
  const { dict: { hero: dict, projects, cursor } } = useI18n()
  return (
    <section id="inicio" className="on-ready relative flex h-svh flex-col items-center overflow-hidden px-4 pb-[clamp(20px,5svh,56px)] pt-[clamp(84px,14svh,170px)]">
      {/* Escenario: ocupa el alto que deja el título; las tarjetas se dimensionan con él (cqh) */}
      <div className="hero-stage mb-[clamp(12px,3svh,40px)]">
        <ProjectCards dict={projects} cursor={cursor.view} />
      </div>

      <div className="relative w-full text-center">
        <h1 className="font-display text-[clamp(2.6rem,min(11vw,11.5svh),11.5rem)] uppercase leading-[0.82]">
          <span className="reveal-line"><span style={{ transitionDelay: "0.25s" }}>{dict.titleTop}</span></span>
          <span className="reveal-line"><span style={{ transitionDelay: "0.38s" }}>{dict.titleBottom}</span></span>
        </h1>
        <p className="side-label fade-up absolute left-[clamp(0px,4vw,80px)] top-[12%] hidden font-display text-[clamp(0.9rem,1.2vw,1.2rem)] uppercase leading-none md:block" style={{ transitionDelay: "0.6s" }}>
          {dict.sideLeft}
        </p>
        <p className="side-label fade-up absolute right-[clamp(0px,4vw,80px)] top-[12%] hidden text-right font-display text-[clamp(0.9rem,1.2vw,1.2rem)] uppercase leading-none md:block" style={{ transitionDelay: "0.6s" }}>
          {dict.sideRight}
        </p>
      </div>
    </section>
  )
}
