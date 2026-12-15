import { notFound } from "next/navigation"
import { getDictionary, hasLocale } from "@/dictionaries"
import { I18nProvider } from "@/dictionaries/provider"
import Header from "@/components/Header"
import Hero from "@/components/Hero"
import Manifesto from "@/components/Manifesto"
import ProjectDetails from "@/components/ProjectDetails"
import Services from "@/components/Services"
import Contact from "@/components/Contact"
import Reveals from "@/components/Reveals"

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
        <Services />
      </main>
      <Contact year={year} />
      <Reveals />
    </I18nProvider>
  )
}
