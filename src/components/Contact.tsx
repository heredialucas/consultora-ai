"use client"

import { site } from "@/config/site"
import { useI18n } from "@/dictionaries/provider"

export default function Contact({ year }: { year: number }) {
  const { contact: dict, footer } = useI18n().dict
  const btn = "rounded-full border border-ink/30 px-8 py-4 text-sm uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-paper"

  return (
    <footer id="contacto" className="bg-paper text-ink">
      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-[clamp(96px,18vh,200px)] text-center">
        <h2 className="font-display text-[clamp(4rem,14vw,12rem)] uppercase leading-[0.85]">{dict.title}</h2>
        <p className="mt-6 max-w-lg text-lg text-ink/70">{dict.lede}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a href={`mailto:${site.contact.email}`} className={btn}>{dict.email}</a>
          {site.contact.whatsapp && (
            <a href={`https://wa.me/${site.contact.whatsapp}`} target="_blank" rel="noopener" className={btn}>{dict.whatsapp}</a>
          )}
        </div>
      </div>
      <div className="flex justify-between border-t border-ink/10 px-[clamp(16px,4vw,56px)] py-6 text-xs uppercase tracking-[0.2em] text-ink/60">
        <span>{site.name}</span>
        <span>© {year} — {footer.rights}</span>
      </div>
    </footer>
  )
}
