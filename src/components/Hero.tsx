"use client"

import { useI18n } from "@/dictionaries/provider"
import ProjectCards from "./ProjectCards"

// Como la referencia: tarjetas en abanico arriba y un título gigante abajo, con dos rótulos a los costados.
export default function Hero() {
  const { dict: { hero: dict, projects, cursor } } = useI18n()
  return (
    <section id="inicio" className="on-ready relative flex min-h-svh flex-col items-center overflow-hidden px-4 pb-[5vh] pt-[clamp(110px,16vh,170px)]">
      <div className="flex flex-1 items-center justify-center pb-[4vh]">
        <ProjectCards dict={projects} cursor={cursor.view} />
      </div>

      <div className="relative w-full text-center">
        <h1 className="font-display text-[clamp(3.4rem,11vw,11.5rem)] uppercase leading-[0.82]">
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
