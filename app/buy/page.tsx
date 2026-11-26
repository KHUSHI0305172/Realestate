import type { Metadata } from "next"
import { BuyView } from "@/components/buy-view"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com" // apna real domain daalo

export const metadata: Metadata = {
  title: "Properties for Sale in Ahmedabad | Nimbark Realty",
  description:
    "Browse verified resale apartments, flats and villas for sale across Ahmedabad. Transparent pricing, genuine listings and end-to-end support from Nimbark Realty.",
  keywords: [
    "properties for sale in Ahmedabad",
    "buy flat in Ahmedabad",
    "buy apartment in Ahmedabad",
    "resale flats Ahmedabad",
    "villas for sale Ahmedabad",
    "verified properties Ahmedabad",
    "Nimbark Realty",
  ],
  alternates: { canonical: "/buy" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/buy`,
    siteName: "Nimbark Realty",
    locale: "en_IN",
    title: "Properties for Sale in Ahmedabad | Nimbark Realty",
    description: "Verified resale apartments and villas across Ahmedabad's prime localities.",
    images: [
      {
        url: "/about-hero-office.png", // better: ek buy-page specific 1200x630 image banao
        width: 1200,
        height: 630,
        alt: "Properties for sale in Ahmedabad by Nimbark Realty",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Properties for Sale in Ahmedabad | Nimbark Realty",
    description: "Verified resale apartments and villas across Ahmedabad.",
    images: ["/about-hero-office.png"],
  },
  robots: { index: true, follow: true },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${siteUrl}/buy#webpage`,
      url: `${siteUrl}/buy`,
      name: "Properties for Sale in Ahmedabad",
      description: "Verified resale apartments and villas across Ahmedabad.",
      isPartOf: { "@id": `${siteUrl}/#organization` },
      about: { "@type": "City", name: "Ahmedabad" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Buy", item: `${siteUrl}/buy` },
      ],
    },
  ],
}

export default function BuyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <BuyView />
    </>
  )
}