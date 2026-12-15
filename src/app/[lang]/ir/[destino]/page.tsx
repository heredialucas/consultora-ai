import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, hasLocale } from "@/dictionaries"
import { site } from "@/config/site"
import { destinos, mailHref, whatsappHref, type Destino } from "@/lib/contact"
import GoTo from "@/components/GoTo"

export function generateStaticParams() {
  return destinos.filter((d) => d !== "agendar" || site.contact.booking).map((destino) => ({ destino }))
}

export const metadata: Metadata = { robots: { index: false, follow: false } }

const isDestino = (d: string): d is Destino => (destinos as readonly string[]).includes(d)

export default async function Ir({ params }: PageProps<"/[lang]/ir/[destino]">) {
  const { lang, destino } = await params
  if (!hasLocale(lang) || !isDestino(destino)) notFound()
  const { contact, projects } = await getDictionary(lang)

  let url: string
  if (destino === "agendar") {
    if (!site.contact.booking) notFound()
    url = site.contact.booking
  } else if (destino.startsWith("mail-")) {
    url = mailHref(contact.mailSubject)
  } else if (destino.startsWith("whatsapp-proyecto-")) {
    const id = destino.replace("whatsapp-proyecto-", "") as keyof typeof projects.items
    url = whatsappHref(contact.waProject.replace("{project}", projects.items[id].title), `web-proyecto-${id}`)
  } else {
    url = whatsappHref(contact.waMessage, `web-${destino.replace("whatsapp-", "")}`)
  }

  const isMail = destino.startsWith("mail-")
  return (
    <GoTo
      url={url}
      replace={!isMail}
      home={`/${lang}`}
      texts={{
        title: destino === "agendar" ? contact.goBooking : isMail ? contact.goMail : contact.goWhatsapp,
        fallback: contact.goFallback,
        back: contact.goBack,
      }}
    />
  )
}
