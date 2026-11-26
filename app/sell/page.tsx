import type { Metadata } from "next"
import { SellView } from "@/components/sell-view"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com" // apna real domain daalo

export const metadata: Metadata = {
  title: "Sell Your Property in Ahmedabad | Nimbark Realty",
  description:
    "Sell your flat, house or villa in Ahmedabad at the best value. Nimbark Realty offers expert pricing guidance, verified buyers and end-to-end support.",
  keywords: [
    "sell property in Ahmedabad",
    "sell flat in Ahmedabad",
    "sell house Ahmedabad",
    "list property for sale Ahmedabad",
    "property resale Ahmedabad",
    "real estate agent Ahmedabad",
    "Nimbark Realty",
  ],
  alternates: { canonical: "/sell" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/sell`,
    siteName: "Nimbark Realty",
    locale: "en_IN",
    title: "Sell Your Property in Ahmedabad | Nimbark Realty",
    description: "Get the best value for your property with expert guidance and verified buyers.",
    images: [
      {
        url: "/about-hero-office.png", // better: ek sell-page specific 1200x630 image banao
        width: 1200,
        height: 630,
        alt: "Sell your property in Ahmedabad with Nimbark Realty",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sell Your Property in Ahmedabad | Nimbark Realty",
    description: "Expert guidance and verified buyers to sell your property in Ahmedabad.",
    images: ["/about-hero-office.png"],
  },
  robots: { index: true, follow: true },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${siteUrl}/sell#service`,
      serviceType: "Property selling assistance",
      name: "Sell Your Property in Ahmedabad",
      description: "Expert pricing guidance, verified buyers and end-to-end support to sell your property.",
      provider: { "@id": `${siteUrl}/#organization` },
      areaServed: { "@type": "City", name: "Ahmedabad" },
      url: `${siteUrl}/sell`,
    },
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/sell#webpage`,
      url: `${siteUrl}/sell`,
      name: "Sell Your Property in Ahmedabad",
      isPartOf: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Sell", item: `${siteUrl}/sell` },
      ],
    },
  ],
}

export default function SellPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SellView />
    </>
  )
}