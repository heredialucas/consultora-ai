"use client"

import { useI18n } from "@/dictionaries/provider"
import Reveal from "./Reveal"

export default function Manifesto() {
  const { manifesto: dict } = useI18n().dict
  return (
    <Reveal as="section" className="mx-auto max-w-4xl px-6 py-[clamp(96px,18vh,200px)] text-center">
      <p className="fade-up font-display text-lg uppercase tracking-wide">✦ {dict.eyebrow}</p>
      <p className="fade-up mt-6 font-display text-[clamp(1.6rem,3vw,2.6rem)] uppercase leading-[1.05]" style={{ transitionDelay: "0.12s" }}>
        {dict.text}
      </p>
    </Reveal>
  )
}
