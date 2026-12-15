"use client"

import { useEffect, useState } from "react"
import { useLenis } from "lenis/react"
import { site } from "@/config/site"
import { useI18n } from "@/dictionaries/provider"
import { mailHref, whatsappHref } from "@/lib/contact"
import { track } from "@/lib/track"

// Menú hamburguesa (solo < sm). Tiene su propio estado para no re-renderizar el Header,
// cuya pestaña de fotos maneja clases a mano. El panel se abre con una cortina desde arriba.
export default function MobileMenu() {
  const { locale, dict: { nav, contact }, switchLocale } = useI18n()
  const [open, setOpen] = useState(false)
  const lenis = useLenis()

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open)
    if (open) lenis?.stop()
    else if (!document.documentElement.classList.contains("is-loading")) lenis?.start()
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, lenis])

  const close = () => setOpen(false)
  // Lenis está detenido con el menú abierto: se reactiva y recién ahí se scrollea al ancla.
  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    close()
    if (lenis) {
      lenis.start()
      lenis.scrollTo(href, { duration: 1.4 })
    } else {
      document.querySelector(href)?.scrollIntoView()
    }
  }
  const links = [
    ["#proyectos", nav.projects],
    ["#servicios", nav.services],
    ["#contacto", nav.contact],
  ] as const

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? nav.close : nav.menu}
        className="burger nav-item fade-up on-ready fixed right-[clamp(16px,2.5vw,36px)] top-6 z-[80] grid size-10 place-items-center sm:hidden"
      >
        <span aria-hidden className="burger-lines" />
      </button>

      <div id="mobile-menu" className="mobile-menu sm:hidden" inert={!open} aria-hidden={!open}>
        <nav className="flex flex-1 flex-col justify-center gap-2 px-6">
          {links.map(([href, label], i) => (
            <a key={href} href={href} onClick={(e) => go(e, href)} className="menu-item font-display text-[clamp(3.5rem,18vw,5.5rem)] uppercase leading-[0.9]" style={{ "--d": `${0.18 + i * 0.07}s` } as React.CSSProperties}>
              {label}
            </a>
          ))}
        </nav>

        <div className="menu-item flex items-end justify-between gap-6 border-t border-paper/15 px-6 pb-[max(28px,env(safe-area-inset-bottom))] pt-6" style={{ "--d": "0.4s" } as React.CSSProperties}>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-paper/60">{nav.language}</p>
            <div className="mt-2 flex gap-1 font-display text-2xl uppercase">
              {(["es", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => l !== locale && switchLocale()}
                  aria-pressed={l === locale}
                  className={`rounded-full px-3 py-1 transition-colors ${l === locale ? "bg-paper text-ink" : "text-paper/70"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.25em] text-paper/60">{nav.write}</p>
            {site.contact.whatsapp && (
              <a
                href={whatsappHref(contact.waMessage, "web-menu")}
                target="_blank"
                rel="noopener"
                onClick={() => track("cta_whatsapp_click", { ubicacion: "menu" })}
                className="mt-2 block text-sm underline-offset-4 hover:underline"
              >
                {contact.whatsapp}
              </a>
            )}
            <a href={mailHref(contact.mailSubject)} onClick={() => track("cta_email_click", { ubicacion: "menu" })} className="mt-1 block text-sm underline-offset-4 hover:underline">{site.contact.email}</a>
          </div>
        </div>
      </div>
    </>
  )
}
