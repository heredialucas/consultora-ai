import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, hasLocale } from "@/dictionaries"
import { whatsappHref } from "@/lib/contact"
import Thanks from "@/components/Thanks"

export function generateStaticParams() {
  return [{ lang: "es" }, { lang: "en" }]
}

export const metadata: Metadata = { robots: { index: false, follow: false } }

// Página a la que llega el formulario al enviarse: cada visita acá es un lead (conversión) en Vercel Analytics.
export default async function Gracias({ params }: PageProps<"/[lang]/gracias">) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { lead, contact } = await getDictionary(lang)
  return (
    <Thanks
      home={`/${lang}`}
      fallbackWa={whatsappHref(contact.waMessage, "web-gracias")}
      texts={{ title: lead.thanksTitle, text: lead.thanksText, wa: lead.thanksWa, back: contact.goBack }}
    />
  )
}
