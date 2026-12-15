import { site } from "@/config/site"

// Link de WhatsApp con el mensaje ya escrito. El código entre paréntesis dice desde dónde
// hicieron click, así cada chat se puede anotar en la planilla con su origen.
export function whatsappHref(message: string, ref: string) {
  const text = `${message} (${ref})`
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`
}

export const mailHref = (subject: string) =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}`
