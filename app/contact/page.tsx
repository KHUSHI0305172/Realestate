import type { Metadata } from "next"
import { ContactHero } from "@/components/contact/contact-hero"
import { GetInTouch } from "@/components/contact/get-in-touch"
import { EnquiryForm } from "@/components/contact/enquiry-form"
import { ListPropertyForm } from "@/components/contact/list-property-form"
import { LocationMap } from "@/components/contact/location-map"
import { CtaBanner } from "@/components/cta-banner"
import { contactInfo } from "@/lib/contact-info"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com" // apna real domain daalo

export const metadata: Metadata = {
  title: "Contact Nimbark Realty | Real Estate Agent in Ahmedabad",
  description:
    "Contact Nimbark Realty in Ahmedabad for rent, buy, sell or property management. Call, WhatsApp, send an enquiry or list your property with us.",
  keywords: [
    "contact Nimbark Realty",
    "real estate agent Ahmedabad contact",
    "list property Ahmedabad",
    "property enquiry Ahmedabad",
    "Nimbark Realty phone number",
  ],
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/contact`,
    siteName: "Nimbark Realty",
    locale: "en_IN",
    title: "Contact Nimbark Realty | Real Estate in Ahmedabad",
    description: "Send an enquiry or list your property with Nimbark Realty, Ahmedabad's trusted real estate partner.",
    images: [
      {
        url: "/about-hero-office.png", // better: ek contact-specific 1200x630 image banao
        width: 1200,
        height: 630,
        alt: "Contact Nimbark Realty, Ahmedabad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Nimbark Realty | Real Estate in Ahmedabad",
    description: "Call, WhatsApp or send an enquiry. List your property with Nimbark Realty.",
    images: ["/about-hero-office.png"],
  },
  robots: { index: true, follow: true },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${siteUrl}/contact#webpage`,
      url: `${siteUrl}/contact`,
      name: "Contact Nimbark Realty",
      isPartOf: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "RealEstateAgent",
      "@id": `${siteUrl}/#organization`,
      name: "Nimbark Realty",
      url: siteUrl,
      image: `${siteUrl}/about-hero-office.png`,
      telephone: contactInfo.phoneTel,
      email: contactInfo.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ahmedabad",
        addressRegion: "Gujarat",
        addressCountry: "IN",
        // streetAddress aur postalCode yaha add karo (Local SEO ke liye important)
      },
      areaServed: { "@type": "City", name: "Ahmedabad" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: contactInfo.phoneTel,
        email: contactInfo.email,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Gujarati"],
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "09:30",
          closes: "19:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: "Sunday",
          opens: "10:00",
          closes: "14:00",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Contact", item: `${siteUrl}/contact` },
      ],
    },
  ],
}

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#F4EFE8]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <ContactHero />

      <section className="relative z-10 -mt-16 px-6 pb-8 lg:-mt-20 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <GetInTouch />
          </div>
          <div className="lg:col-span-3">
            <EnquiryForm />
          </div>
        </div>
      </section>

      <ListPropertyForm />
      <LocationMap />
      <CtaBanner />
    </main>
  )
}