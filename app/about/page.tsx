import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  Users,
  Repeat,
  UserCog,
  MapPin,
  Target,
  Eye,
  ShieldCheck,
  Headphones,
  CheckCircle2,
  Home,
  Building2,
  Tag,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowRight,
} from "lucide-react"
import { contactInfo, whatsappLink } from "@/lib/contact-info"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.nimbarkrealty.com" // apna real domain daalo

export const metadata: Metadata = {
  title: "About Us | Nimbark Realty – Trusted Real Estate in Ahmedabad",
  description:
    "Nimbark Realty is Ahmedabad's trusted real estate partner for rent, buy, sell and owner services. 1,200+ verified listings, 25+ localities, transparent pricing.",
  keywords: [
    "Nimbark Realty",
    "real estate Ahmedabad",
    "property for rent in Ahmedabad",
    "buy property Ahmedabad",
    "sell property Ahmedabad",
    "property management Ahmedabad",
    "real estate agent Ahmedabad",
    "verified listings Ahmedabad",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/about`,
    siteName: "Nimbark Realty",
    locale: "en_IN",
    title: "About Nimbark Realty | Real Estate in Ahmedabad",
    description: "End-to-end rental, resale and owner services in Ahmedabad with transparency, expertise and care.",
    images: [
      {
        url: "/about-hero-office.png",
        width: 1200,
        height: 630,
        alt: "Nimbark Realty office in Ahmedabad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Nimbark Realty | Real Estate in Ahmedabad",
    description: "Ahmedabad's trusted real estate partner for rent, buy, sell and owner services.",
    images: ["/about-hero-office.png"],
  },
  robots: { index: true, follow: true },
}

const storyHighlights = [
  { icon: Users, title: "Rental", sub: "Solutions" },
  { icon: Repeat, title: "Resale", sub: "Expertise" },
  { icon: UserCog, title: "Owner", sub: "Services" },
  { icon: MapPin, title: "Local", sub: "Specialists" },
]

const stats = [
  { icon: ShieldCheck, value: "1,200+", label: "Verified Listings" },
  { icon: MapPin, value: "25+", label: "Localities Served" },
  { icon: Users, value: "3,500+", label: "Happy Clients" },
  { icon: Headphones, value: "24/7", label: "Fast Support" },
]

const trustPoints = [
  "100% verified properties and documents",
  "Deep knowledge of Ahmedabad's local markets",
  "Personalized support from inquiry to possession",
  "Honest advice, transparent pricing",
  "End-to-end assistance for owners and tenants",
]

// href: apni site ke actual routes ke hisaab se badal lena
const services = [
  { icon: Home, title: "Rent", href: "/rent", desc: "Find the perfect home for rent in prime localities." },
  { icon: Building2, title: "Buy", href: "/buy", desc: "Explore residential properties that fit your lifestyle and budget." },
  { icon: Tag, title: "Sell", href: "/sell", desc: "Get the best value for your property with our expert guidance." },
  {
    icon: UserCog,
    title: "Owner Services",
    href: "/contact",
    desc: "We help you manage, rent, and maintain your property with ease.",
  },
]

// NOTE: image files ko rename karo (e.g. team-manjeet-nimbark.png) aur yaha path update karo
const team = [
  { name: "Manjeet Nimbark (Founder)", img: "/team-harshil.png" },
  { name: "Utkarsh Shah", img: "/team-neha.png" },
  { name: "Jainam Vaishnav", img: "/team-vatsal.png" },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "RealEstateAgent",
      "@id": `${siteUrl}/#organization`,
      name: "Nimbark Realty",
      url: siteUrl,
      image: `${siteUrl}/about-hero-office.png`,
      description: "Ahmedabad's trusted real estate partner offering rental, resale and owner services.",
      telephone: contactInfo.phoneTel,
      email: contactInfo.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ahmedabad",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      areaServed: { "@type": "City", name: "Ahmedabad" },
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
      employee: team.map((m) => ({ "@type": "Person", name: m.name })),
    },
    {
      "@type": "AboutPage",
      "@id": `${siteUrl}/about#webpage`,
      url: `${siteUrl}/about`,
      name: "About Nimbark Realty",
      isPartOf: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "About Us", item: `${siteUrl}/about` },
      ],
    },
  ],
}

export default function AboutPage() {
  return (
    <main className="overflow-x-hidden bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Full-bleed banner image on the right, blended into the page background on its left edge */}
        <div className="pointer-events-none absolute inset-y-0 right-0 z-0 w-[48%] [mask-image:linear-gradient(to_right,transparent_0%,black_38%)] lg:[mask-image:none] lg:w-[52%]">
          <Image
            src="/about-hero-office.png"
            alt="Nimbark Realty modern office reception and workspace in Ahmedabad"
            fill
            priority
            sizes="52vw"
            className="object-cover object-[25%_50%] lg:object-center"
          />
          {/* Clean left-edge fade only: image stays vivid, blends smoothly into the cream background */}
          <div className="absolute inset-0 hidden bg-gradient-to-r from-background from-0% via-background/70 via-15% to-transparent to-45% lg:block" />
        </div>

        <div className="relative grid grid-cols-1 items-center gap-1 px-4 py-6 sm:gap-8 sm:px-8 sm:py-12 lg:grid-cols-2 lg:px-16 lg:py-20">
          <div className="flex max-w-[52%] flex-col justify-center lg:max-w-none">
            <h1 className="font-heading text-xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-4xl">
              About Nimbark Realty
            </h1>
            <p className="mt-2 max-w-lg text-xs leading-snug text-muted-foreground sm:mt-5 sm:text-sm sm:leading-relaxed">
              Nimbark Realty is Ahmedabad&apos;s trusted real estate partner, offering end-to-end solutions for rental,
              resale, and owner services with transparency, expertise, and care.
            </p>
            <div>
              <Link
                href="/buy"
                className="mt-3 inline-flex w-auto items-center justify-center gap-2 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-accent transition-opacity hover:opacity-90 sm:mt-8 sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <Building2 className="h-4 w-4 text-accent" />
                Explore Properties
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Everything below the hero sits on the card-colored surface */}
      <div className="bg-[#F4EFE8]">
        {/* Our Story */}
        <section className="grid items-center gap-6 px-4 py-6 sm:gap-10 sm:px-8 sm:py-8 lg:grid-cols-2 lg:px-16 lg:py-12">
          <div className="relative h-56 overflow-hidden rounded-xl sm:h-96">
            <Image
              src="/about-team-meeting.png"
              alt="Nimbark Realty team collaborating in the office"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our Story</p>
            <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Built on Trust. Focused on You.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:mt-5">
              Founded with a vision to simplify real estate in Ahmedabad, Nimbark Realty brings together deep local
              knowledge, verified listings, and personalized service to help clients find the right property or the
              right tenant&mdash;faster and stress-free.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Whether you&apos;re looking to{" "}
              <Link href="/rent" className="font-medium text-accent hover:underline">
                rent your next home
              </Link>
              ,{" "}
              <Link href="/buy" className="font-medium text-accent hover:underline">
                buy a perfect space
              </Link>
              ,{" "}
              <Link href="/sell" className="font-medium text-accent hover:underline">
                sell your property
              </Link>
              , or need help managing it&mdash;we&apos;re here to support you at every step.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:mt-8 sm:grid-cols-4 sm:gap-y-6">
              {storyHighlights.map((item, i) => (
                <div
                  key={item.title}
                  className={`flex items-center gap-3 ${i !== 0 ? "sm:border-l sm:border-border sm:pl-4" : ""}`}
                >
                  <item.icon className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.5} />
                  <p className="text-sm font-medium leading-tight text-foreground">
                    {item.title}
                    <br />
                    {item.sub}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="px-4 py-6 sm:px-8 sm:py-8 lg:px-16">
          <div className="grid gap-6 rounded-2xl bg-[#EAE1D5] px-5 py-7 sm:gap-8 sm:px-8 sm:py-10 md:grid-cols-2 md:gap-0">
            <div className="flex items-start gap-4 sm:gap-5 md:pr-10">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card text-accent shadow-sm sm:h-16 sm:w-16">
                <Target className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading text-lg font-bold text-foreground sm:text-xl">Our Mission</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  To deliver honest, reliable, and efficient real estate solutions that create lasting value for our
                  clients and community.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 border-t border-border/70 pt-6 sm:gap-5 md:border-l md:border-t-0 md:pl-10 md:pt-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card text-accent shadow-sm sm:h-16 sm:w-16">
                <Eye className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading text-lg font-bold text-foreground sm:text-xl">Our Vision</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  To be Ahmedabad&apos;s most trusted real estate brand&mdash;known for integrity, innovation, and
                  exceptional client experiences.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="px-4 py-6 sm:px-8 sm:py-8 lg:px-16">
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-start gap-3 rounded-xl border border-border bg-[#EAE1D5] px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-accent sm:h-11 sm:w-11">
                  <s.icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="font-heading text-xl font-extrabold text-accent sm:text-2xl">{s.value}</p>
                  <p className="text-xs text-muted-foreground sm:text-sm">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Trust + Services */}
        <section className="grid items-stretch gap-6 px-4 py-6 sm:gap-10 sm:px-8 sm:py-10 lg:grid-cols-2 lg:px-16">
          <div className="flex h-full min-w-0 flex-col py-2 sm:py-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Why Clients Trust Us</p>
            <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Transparent. Reliable. Local.
            </h2>
            <ul className="mt-6 flex flex-1 flex-col justify-between gap-4 sm:mt-8 sm:gap-5">
              {trustPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
                  <span className="text-sm text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex h-full min-w-0 flex-col rounded-2xl bg-cream p-4 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our Services</p>
            <div className="mt-5 grid flex-1 auto-rows-fr gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4">
              {services.map((svc) => (
                <Link
                  key={svc.title}
                  href={svc.href}
                  className="flex items-start gap-3 rounded-xl bg-card p-4 transition-shadow hover:shadow-md"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-accent">
                    <svc.icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground">{svc.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{svc.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Team + Get in touch */}
        <section className="px-4 py-6 sm:px-8 sm:py-8 lg:px-16">
          <div className="grid gap-8 rounded-2xl bg-cream px-5 py-7 sm:px-8 sm:py-10 lg:grid-cols-2 lg:gap-0">
            <div className="min-w-0 lg:pr-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Meet Our Team</p>
              <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Local Experts. Real Support.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Our experienced team is always ready to guide you with the right solutions and genuine advice.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:flex sm:gap-8">
                {team.map((member) => (
                  <div key={member.name} className="flex min-w-0 flex-col items-center text-center">
                    <div className="relative h-16 w-16 overflow-hidden rounded-full sm:h-20 sm:w-20">
                      <Image
                        src={member.img || "/placeholder.svg"}
                        alt={`${member.name} at Nimbark Realty`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <p className="mt-3 text-xs font-bold leading-tight text-foreground sm:text-sm">{member.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0 border-t border-accent/40 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Get In Touch</p>
              <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                We&apos;re Here to Help
              </h2>
              <ul className="mt-6 flex flex-col gap-4 sm:gap-5">
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
                  <a href={`tel:${contactInfo.phoneTel}`} className="text-sm text-foreground hover:text-accent">
                    {contactInfo.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="min-w-0 break-words text-sm text-foreground hover:text-accent"
                  >
                    {contactInfo.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
                  <span className="text-sm text-foreground">Ahmedabad, Gujarat, India</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
                  <span className="text-sm leading-relaxed text-foreground">
                    Mon &ndash; Sat: 9:30 AM &ndash; 7:00 PM
                    <br />
                    Sunday: 10:00 AM &ndash; 2:00 PM
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* WhatsApp CTA */}
        <section className="px-4 pb-10 pt-4 sm:px-8 sm:pb-14 sm:pt-6 lg:px-16">
          <div className="flex flex-col items-stretch gap-5 rounded-xl bg-primary px-5 py-6 text-primary-foreground sm:gap-6 sm:px-10 sm:py-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full border border-accent text-accent sm:flex">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-xl font-extrabold tracking-tight text-accent sm:text-2xl">
                  Let&apos;s Connect on WhatsApp
                </h2>
                <p className="mt-2 text-sm text-primary-foreground/80">
                  Have a question or ready to get started? Chat with us now.
                </p>
              </div>
            </div>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-6 py-3.5 text-sm font-semibold text-primary transition-opacity hover:opacity-90 md:w-auto"
            >
              Chat on WhatsApp
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}