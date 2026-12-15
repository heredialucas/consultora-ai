"use client"

import { ScrollTrigger, useGSAP } from "@/lib/gsap"

// Un solo ScrollTrigger.batch() para todos los bloques .reveal: agrega `is-inview` (una vez) y las
// transiciones CSS hacen el resto. Sin estado de React, así revelar no re-renderiza nada.
export default function Reveals() {
  useGSAP(() => {
    ScrollTrigger.batch(".reveal", {
      start: "top 85%",
      once: true,
      onEnter: (els) => els.forEach((el) => el.classList.add("is-inview")),
    })
  })
  return null
}
