import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Bebas_Neue, Inter } from "next/font/google"
import { getDictionary, hasLocale, locales } from "@/dictionaries"
import SmoothScroll from "@/components/SmoothScroll"
import Cursor from "@/components/Cursor"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google"
import Tracking from "@/components/Tracking"
import Script from "next/script"
import { site, siteUrl } from "@/config/site"
import "../globals.css"

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" })
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

// Google Tag Manager y GA4: los IDs salen de site.analytics; una variable de Vercel los puede pisar.
const gtmId = process.env.NEXT_PUBLIC_GTM_ID || site.analytics.gtm
const gaId = process.env.NEXT_PUBLIC_GA_ID || site.analytics.ga4
const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID || site.analytics.clarity
const metaPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID || site.analytics.metaPixel).replace(/\D/g, "")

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
      {gtmId && <GoogleTagManager gtmId={gtmId} />}
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
        <Tracking />
        <Analytics />
        <SpeedInsights />
        {metaPixelId && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(metaPixelId)});fbq('track','PageView');`}
          </Script>
        )}
        {clarityId && (
          <Script id="clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarityId)});`}
          </Script>
        )}
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  )
}
