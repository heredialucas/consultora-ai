import { notFound } from "next/navigation"
import { getDictionary, hasLocale } from "@/dictionaries"
import { I18nProvider } from "@/dictionaries/provider"
import Header from "@/components/Header"
import Hero from "@/components/Hero"
import Manifesto from "@/components/Manifesto"
import ProjectDetails from "@/components/ProjectDetails"
import LiveDemo from "@/components/LiveDemo"
import Services from "@/components/Services"
import Contact from "@/components/Contact"
import Reveals from "@/components/Reveals"
import { site, siteUrl } from "@/config/site"

async function currentYear() {
  "use cache"
  return new Date().getFullYear()
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  // Los dos idiomas van al cliente para cambiar sin recargar la página.
  const [es, en, year] = await Promise.all([getDictionary("es"), getDictionary("en"), currentYear()])

  return (
    <I18nProvider initial={lang} dicts={{ es, en }}>
      <Header />
      <main>
        <Hero />
        <Manifesto />
        <ProjectDetails />
        <LiveDemo />
        <Services />
      </main>
      <Contact year={year} />
      <Reveals />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: site.name,
            url: `${siteUrl}/${lang}`,
            logo: `${siteUrl}/brand/icon-512.png`,
            image: `${siteUrl}/brand/icon-512.png`,
            description: es.meta.description,
            email: site.contact.email,
            telephone: `+${site.contact.whatsapp}`,
            areaServed: "AR",
            availableLanguage: ["es", "en"],
            knowsAbout: ["Inteligencia artificial", "Automatización", "Software a medida", "Ventas por WhatsApp"],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </I18nProvider>
  )
}
