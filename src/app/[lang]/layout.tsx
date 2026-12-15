import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Bebas_Neue, Inter } from "next/font/google"
import { getDictionary, hasLocale, locales } from "@/dictionaries"
import SmoothScroll from "@/components/SmoothScroll"
import Cursor from "@/components/Cursor"
import { site } from "@/config/site"
import "../globals.css"

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" })
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { meta } = await getDictionary(lang)
  return {
    metadataBase: new URL(`https://${site.domain}`),
    title: meta.title,
    description: meta.description,
    alternates: { languages: { es: "/es", en: "/en" } },
    openGraph: { title: meta.title, description: meta.description, locale: lang === "es" ? "es_AR" : "en_US", type: "website" },
  }
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return (
    <html lang={lang} className={`${bebas.variable} ${inter.variable} is-loading`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
      </body>
    </html>
  )
}
