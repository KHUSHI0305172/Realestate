import type { MetadataRoute } from "next"
import { fetchVisiblePropertySlugs } from "@/lib/property-server"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com"

  const staticPages: MetadataRoute.Sitemap = ["", "/rent", "/buy", "/about", "/contact"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.8,
  }))

  let propertyPages: MetadataRoute.Sitemap = []
  try {
    const slugs = await fetchVisiblePropertySlugs()
    propertyPages = slugs.map((slug) => ({
      url: `${base}/property/${encodeURIComponent(slug)}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    }))
  } catch (e) {
    console.error("sitemap: failed to load properties", e)
  }

  return [...staticPages, ...propertyPages]
}