import type { Metadata } from "next"
import { RentView } from "@/components/rent-view"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com" // apna real domain daalo

export const metadata: Metadata = {
  title: "Properties for Rent in Ahmedabad | Nimbark Realty",
  description:
    "Browse verified rental apartments, flats and homes across Ahmedabad's prime localities. Genuine listings, transparent pricing and quick support from Nimbark Realty.",
  keywords: [
    "properties for rent in Ahmedabad",
    "flats for rent in Ahmedabad",
    "apartments for rent Ahmedabad",
    "house for rent Ahmedabad",
    "rental homes Ahmedabad",
    "verified rental listings Ahmedabad",
    "Nimbark Realty",
  ],
  alternates: { canonical: "/rent" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/rent`,
    siteName: "Nimbark Realty",
    locale: "en_IN",
    title: "Properties for Rent in Ahmedabad | Nimbark Realty",
    description: "Verified rental apartments and homes across Ahmedabad's prime localities.",
    images: [
      {
        url: "/about-hero-office.png", // better: ek rent-page specific 1200x630 image banao
        width: 1200,
        height: 630,
        alt: "Properties for rent in Ahmedabad by Nimbark Realty",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Properties for Rent in Ahmedabad | Nimbark Realty",
    description: "Verified rental apartments and homes across Ahmedabad.",
    images: ["/about-hero-office.png"],
  },
  robots: { index: true, follow: true },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${siteUrl}/rent#webpage`,
      url: `${siteUrl}/rent`,
      name: "Properties for Rent in Ahmedabad",
      description: "Verified rental apartments and homes across Ahmedabad.",
      isPartOf: { "@id": `${siteUrl}/#organization` },
      about: { "@type": "City", name: "Ahmedabad" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Rent", item: `${siteUrl}/rent` },
      ],
    },
  ],
}

export default function RentPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <RentView />
    </>
  )
}