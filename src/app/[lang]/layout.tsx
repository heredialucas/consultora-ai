import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Bebas_Neue, Inter } from "next/font/google"
import { getDictionary, hasLocale, locales } from "@/dictionaries"
import SmoothScroll from "@/components/SmoothScroll"
import Cursor from "@/components/Cursor"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { GoogleAnalytics } from "@next/third-parties/google"
import Tracking from "@/components/Tracking"
import { siteUrl } from "@/config/site"
import "../globals.css"

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" })
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

// ID de GA4 (G-XXXX). Sin la variable no se carga Google Analytics.
const gaId = process.env.NEXT_PUBLIC_GA_ID

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { meta } = await getDictionary(lang)
  return {
    metadataBase: new URL(siteUrl),
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${lang}`, languages: { es: "/es", en: "/en", "x-default": "/es" } },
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
        <Tracking />
        <Analytics />
        <SpeedInsights />
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  )
}
