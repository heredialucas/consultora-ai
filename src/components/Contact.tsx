"use client"

import { site } from "@/config/site"
import { useI18n } from "@/dictionaries/provider"
import { goHref } from "@/lib/contact"
import { track } from "@/lib/track"
import LeadForm from "./LeadForm"

export default function Contact({ year }: { year: number }) {
  const { locale, dict: { contact: dict, footer, lead } } = useI18n()
  const btn = "rounded-full border border-ink/30 px-8 py-4 text-sm uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-paper"

  return (
    <footer id="contacto" data-track-view="section" data-track-id="contacto" className="bg-paper text-ink">
      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-[clamp(96px,18vh,200px)] text-center">
        <h2 className="font-display text-[clamp(4rem,14vw,12rem)] uppercase leading-[0.85]">{dict.title}</h2>
        <p className="mt-6 max-w-lg text-lg text-ink/70">{dict.lede}</p>
        <LeadForm />
        <p className="mt-16 text-sm uppercase tracking-[0.2em] text-ink/60">{lead.or}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          {site.contact.whatsapp && (
            <a
              href={goHref(locale, "whatsapp-contacto")}
              target="_blank"
              rel="noopener"
              onClick={() => track("cta_whatsapp_click", { ubicacion: "contacto" })}
              className={`${btn} bg-ink text-paper hover:opacity-80`}
            >
              {dict.whatsapp}
            </a>
          )}
          {site.contact.booking && (
            <a
              href={goHref(locale, "agendar")}
              target="_blank"
              rel="noopener"
              onClick={() => track("booking_click", { ubicacion: "contacto" })}
              className={btn}
            >
              {dict.book}
            </a>
          )}
          <a href={goHref(locale, "mail-contacto")} onClick={() => track("cta_email_click", { ubicacion: "contacto" })} className={btn}>
            {dict.email}
          </a>
        </div>
      </div>
      <div className="flex justify-between border-t border-ink/10 px-[clamp(16px,4vw,56px)] py-6 text-xs uppercase tracking-[0.2em] text-ink/60">
        <span>{site.name}</span>
        <span>© {year} — {footer.rights}</span>
      </div>
    </footer>
  )
}
