import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import PropertyClient from "./property-client"
import { fetchPropertyBySlug } from "@/lib/property-server"
import {
  inr, isVisibleToUsers, listingKind, pick, pretty, serialize, str, toNumber, uniq,
  getImages, isTruthy, type Doc,
} from "@/lib/property-helpers"

// 5 minute ISR: admin ma edit kari ne 5 min ma Google/users ne update dekhase
export const revalidate = 300

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com" // <-- real domain

type Props = { params: Promise<{ slug: string }> }
// NOTE: Next 14 hoy to: { params: { slug: string } } karo ane `await params` ni jagya e `params` vapro.

const getProperty = cache(async (rawSlug: string) => {
  let slug = rawSlug
  try {
    slug = decodeURIComponent(rawSlug)
  } catch {}
  const found = await fetchPropertyBySlug(slug)
  if (!found || !isVisibleToUsers(found.d)) return null
  return { slug, ...found }
})

function absolute(url: string) {
  if (!url) return ""
  return /^https?:\/\//i.test(url) ? url : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`
}

function buildSeo(slug: string, d: Doc) {
  const kind = listingKind(d)
  const isRent = kind === "rent"
  const name = str(d.title) || "Property"
  const location = uniq([str(d.location), str(d.city)]).join(", ") || "Ahmedabad"
  const price = isTruthy(d.hidePrice) ? 0 : toNumber(d.price ?? d.budget)
  const images = getImages(d).map(absolute)
  const bhk = String(pick(d, ["configuration", "propertyType", "type"]) ?? name).match(/(\d)\s*bhk/i)?.[1]
  const beds = toNumber(pick(d, ["bedrooms", "beds", "bedroom", "bhk"])) || Number(bhk) || 0
  const baths = toNumber(pick(d, ["bathrooms", "baths", "bathroom"]))
  const area = toNumber(pick(d, ["area", "areaSqft", "sqft", "builtUpArea", "superBuiltUpArea"]))
  const longDesc = str(d.description) || str(d.shortDescription)

  const title = `${name} for ${isRent ? "Rent" : "Sale"} in ${location}`
  const description = [
    `${name} for ${isRent ? "rent" : "sale"} in ${location}.`,
    price ? `Price ${inr(price)}${isRent ? " per month" : ""}.` : "",
    longDesc,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 158)

  const url = `${SITE_URL}/property/${encodeURIComponent(slug)}`

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateListing",
        "@id": `${url}#listing`,
        url,
        name: title,
        description: longDesc || description,
        ...(images.length ? { image: images.slice(0, 6) } : {}),
        ...(price
          ? {
              offers: {
                "@type": "Offer",
                price,
                priceCurrency: "INR",
                availability: "https://schema.org/InStock",
                businessFunction: isRent
                  ? "http://purl.org/goodrelations/v1#LeaseOut"
                  : "http://purl.org/goodrelations/v1#Sell",
              },
            }
          : {}),
        about: {
          "@type": "Accommodation",
          name,
          ...(beds ? { numberOfBedrooms: beds } : {}),
          ...(baths ? { numberOfBathroomsTotal: baths } : {}),
          ...(area ? { floorSize: { "@type": "QuantitativeValue", value: area, unitCode: "FTK" } } : {}),
          address: {
            "@type": "PostalAddress",
            addressLocality: str(d.city) || "Ahmedabad",
            ...(str(d.location) ? { streetAddress: str(d.location) } : {}),
            addressRegion: str(d.state) || "Gujarat",
            ...(str(d.pincode) ? { postalCode: str(d.pincode) } : {}),
            addressCountry: "IN",
          },
        },
        provider: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: isRent ? "Rent" : "Buy", item: `${SITE_URL}/${isRent ? "rent" : "buy"}` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  }

  return { title, description, images, jsonLd }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const found = await getProperty(slug)
  if (!found) {
    return { title: "Property not found", robots: { index: false, follow: false } }
  }
  const { title, description, images } = buildSeo(found.slug, found.d)

  return {
    title,
    description,
    alternates: { canonical: `/property/${found.slug}` },
    openGraph: {
      type: "website",
      url: `/property/${found.slug}`,
      title,
      description,
      siteName: "Nimbark Realty",
      locale: "en_IN",
      images: images.length ? [{ url: images[0], alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.length ? [images[0]] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const found = await getProperty(slug)
  if (!found) notFound()

  const { jsonLd } = buildSeo(found.slug, found.d)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PropertyClient initial={{ id: found.id, d: serialize(found.d) }} />
    </>
  )
}