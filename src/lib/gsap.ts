"use client"

import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

// Registro único a nivel de módulo (skill gsap-react). Solo lo que se usa: SplitText no se usaba.
gsap.registerPlugin(ScrollTrigger, useGSAP)

// Fix oficial para mobile: la barra de direcciones que aparece/desaparece no dispara refresh()
// (evita saltos y recálculos en pleno scroll táctil).
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true })

// Curva de la referencia: cubic-bezier(.19,1,.22,1) ≈ expo.out
export const EASE = "expo.out"

export { gsap, ScrollTrigger, useGSAP }
