import type { MetadataRoute } from "next"
import { siteUrl } from "@/config/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { es: `${siteUrl}/es`, en: `${siteUrl}/en` }
  return [
    { url: `${siteUrl}/es`, changeFrequency: "monthly", priority: 1, alternates: { languages } },
    { url: `${siteUrl}/en`, changeFrequency: "monthly", priority: 0.8, alternates: { languages } },
  ]
}
