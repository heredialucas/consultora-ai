"use client"

import { memo, useRef, useState } from "react"
import { projects } from "@/config/projects"
import { useI18n } from "@/dictionaries/provider"
import { site } from "@/config/site"
import { goHref } from "@/lib/contact"
import { track } from "@/lib/track"
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap"
import ProjectVideo from "./ProjectVideo"
import Reveal from "./Reveal"

const ordered = [projects[1], projects[2], projects[0], projects[3]] // los destacados (WhatsApp, Instagram) primero
const pad = (n: number) => String(n).padStart(2, "0")

// Escritorio: vitrina sticky. El video queda fijo a la izquierda y cada proyecto entra con una
// cortina mientras el anterior se achica y se apaga; los textos pasan a la derecha.
// La cortina es solo transform (capa que sube + contenido que baja lo mismo = máscara): la compone
// la GPU, a diferencia de clip-path, que repintaba el video en cada frame.
// Mobile: cada proyecto con su video, que se endereza y crece al entrar en pantalla.
export default function ProjectDetails() {
  const { locale, dict: { projects: dict, contact } } = useI18n()
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const articles = gsap.utils.toArray<HTMLElement>(".proj")

      // Cuál está activo (decide qué video corre y el contador). Corre siempre, también con reduced motion.
      articles.forEach((a, i) => {
        ScrollTrigger.create({ trigger: a, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && setActive(i) })
      })

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const layers = gsap.utils.toArray<HTMLElement>(".stage-layer")
        layers.forEach((layer, i) => {
          if (i === 0) return
          const st = { trigger: articles[i], start: "top bottom", end: "top 35%", scrub: true }
          gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: st })
            .fromTo(layer, { yPercent: 100 }, { yPercent: 0 }, 0)
            .fromTo(layer.firstElementChild, { yPercent: -100 }, { yPercent: 0 }, 0)
            .to(layers[i - 1], { scale: 0.88, opacity: 0.25 }, 0)
        })
        // Números gigantes de cada texto: se desplazan más lento que el texto (profundidad).
        articles.forEach((a) => {
          gsap.fromTo(a.querySelector(".proj-num"), { yPercent: 40 }, { yPercent: -40, ease: "none", scrollTrigger: { trigger: a, start: "top bottom", end: "bottom top", scrub: true } })
        })
      })

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".proj-mobile-media").forEach((el, i) => {
          gsap.fromTo(
            el,
            { scale: 0.78, rotate: i % 2 ? 5 : -5, yPercent: 12 },
            { scale: 1, rotate: 0, yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: true } },
          )
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="proyectos" data-track-view="section" data-track-id="proyectos" className="scroll-mt-10 px-[clamp(16px,4vw,56px)] pt-[clamp(80px,14vh,160px)] text-ink">
      <Reveal className="mx-auto max-w-6xl text-center">
        <p className="fade-up font-display text-lg uppercase tracking-wide">✦ {dict.eyebrow}</p>
        <h2 className="fade-up mt-3 font-display text-[clamp(3.5rem,11vw,10rem)] uppercase leading-[0.82]" style={{ transitionDelay: "0.08s" }}>
          {dict.title}
        </h2>
        <p className="fade-up mx-auto mt-5 max-w-md text-ink/70" style={{ transitionDelay: "0.16s" }}>{dict.lede}</p>
      </Reveal>

      <div className="mx-auto grid max-w-7xl md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-[clamp(32px,6vw,96px)]">
        {/* Vitrina sticky (solo escritorio) */}
        <div className="hidden md:block">
          <div className="stage sticky mx-auto">
            <div className="stage-clip">
              {ordered.map((p, i) => (
                <div key={p.id} className="stage-layer" style={{ zIndex: i }}>
                  <div className="absolute inset-0">
                    <ProjectVideo src={p.video} poster={p.poster} accent={p.accent} active={active === i} className="video-frame--lg" lazy />
                  </div>
                </div>
              ))}
            </div>
            <p className="absolute -bottom-10 left-0 right-0 flex justify-between font-display text-lg uppercase tracking-wide">
              <span>{pad(active + 1)} / {pad(ordered.length)}</span>
              <span className="flex items-center gap-2">
                <i aria-hidden className="size-2 rounded-full transition-colors duration-500" style={{ background: ordered[active].accent }} />
                {dict.items[ordered[active].id].tag.split("·")[0]}
              </span>
            </p>
          </div>
        </div>

        {/* Textos: componente memoizado, cambiar de proyecto activo no los re-renderiza */}
        <ProjectTexts dict={dict} contact={contact} locale={locale} />
      </div>
    </section>
  )
}

type ProjectsDict = ReturnType<typeof useI18n>["dict"]["projects"]
type ContactDict = ReturnType<typeof useI18n>["dict"]["contact"]

const ProjectTexts = memo(function ProjectTexts({ dict, contact, locale }: { dict: ProjectsDict; contact: ContactDict; locale: string }) {
  return (
    <div>
      {ordered.map((p, i) => {
        const item = dict.items[p.id]
        return (
          <article key={p.id} id={`proyecto-${p.id}`} data-track-view="project" data-track-id={p.id} className="proj relative flex scroll-mt-24 flex-col justify-center py-[clamp(56px,10vh,96px)] md:min-h-[100svh]">
            <div className="proj-mobile-media mx-auto mb-10 aspect-[3/4.12] w-full max-w-[min(420px,86vw)] md:hidden">
              <ProjectVideo src={p.video} poster={p.poster} accent={p.accent} className="video-frame--lg" lazy />
            </div>
            <span aria-hidden className="proj-num pointer-events-none absolute -top-2 right-0 hidden select-none font-display text-[clamp(8rem,16vw,15rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgb(17_17_17/0.14)] md:block">
              {pad(i + 1)}
            </span>
            <Reveal className="relative">
              <p className="fade-up flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.3em] text-ink/70">
                <span aria-hidden className="size-2 rounded-full" style={{ background: p.accent }} />
                {item.tag}
              </p>
              <h3 className="fade-up mt-4 font-display text-[clamp(2.6rem,5vw,4.75rem)] uppercase leading-[0.9]" style={{ transitionDelay: "0.06s" }}>{item.title}</h3>
              <p className="fade-up mt-5 text-lg text-ink/75" style={{ transitionDelay: "0.12s" }}>{item.summary}</p>
              <ul className="mt-8 space-y-3">
                {item.points.map((pt, j) => (
                  <li key={pt} className="fade-up flex gap-3 border-b border-ink/10 pb-3 text-ink/85" style={{ transitionDelay: `${0.18 + j * 0.06}s` }}>
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: p.accent }} />
                    {pt}
                  </li>
                ))}
              </ul>
              {site.contact.whatsapp && (
                <a
                  href={goHref(locale, `whatsapp-proyecto-${p.id}`)}
                  target="_blank"
                  rel="noopener"
                  onClick={() => track("cta_whatsapp_click", { ubicacion: "proyecto", proyecto: p.id })}
                  className="fade-up mt-8 inline-flex items-center gap-3 rounded-full border border-ink/30 px-6 py-3 text-sm uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-paper"
                  style={{ transitionDelay: `${0.18 + item.points.length * 0.06}s` }}
                >
                  <span aria-hidden className="size-2 rounded-full" style={{ background: p.accent }} />
                  {contact.projectCta}
                </a>
              )}
            </Reveal>
          </article>
        )
      })}
    </div>
  )
})
