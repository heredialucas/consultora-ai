"use client"

import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

// Registro único a nivel de módulo (skill gsap-react).
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

// Curva de la referencia: cubic-bezier(.19,1,.22,1) ≈ expo.out
export const EASE = "expo.out"

export { gsap, ScrollTrigger, SplitText, useGSAP }
