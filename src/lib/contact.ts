import { site } from "@/config/site"

// Link de WhatsApp con el mensaje ya escrito. La línea "Ref" al final dice desde dónde hicieron
// click, así cada chat se puede anotar en la planilla con su origen.
export function whatsappHref(message: string, ref: string) {
  const text = `${message}\n\nRef: ${ref}`
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`
}

export const mailHref = (subject: string) =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}`

// Los botones de contacto pasan por /[lang]/ir/[destino]. Esa página cuenta como una visita en
// Vercel Web Analytics (gratis en Hobby) y enseguida abre WhatsApp o el mail. Así cada click
// queda medido por botón sin GA4 ni eventos pagos.
export const projectIds = ["dg-autopartes", "whatsapp", "instagram", "nutri-app"] as const
export const destinos = [
  "whatsapp-contacto",
  "whatsapp-menu",
  ...projectIds.map((id) => `whatsapp-proyecto-${id}` as const),
  "mail-contacto",
  "mail-menu",
  "agendar",
] as const
export type Destino = (typeof destinos)[number]

export const goHref = (lang: string, destino: Destino) => `/${lang}/ir/${destino}`
