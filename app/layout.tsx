import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
})
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.nimbarkrealty.com' // <-- tamaro real domain
const SITE_NAME = 'Nimbark Realty'
const DESCRIPTION =
  'Nimbark Realty: Ahmedabad ma flats, houses, shops ane offices rent & buy mate trusted property consultant. Verified listings, fast support ane local expertise.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Nimbark Realty | Property for Rent & Sale in Ahmedabad',
    template: '%s | Nimbark Realty',
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'property in Ahmedabad',
    'flats for rent in Ahmedabad',
    'flats for sale in Ahmedabad',
    'real estate Ahmedabad',
    'resale property Ahmedabad',
    'property dealer Ahmedabad',
    'Nimbark Realty',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'Real Estate',
  formatDetection: { telephone: true, email: true, address: true },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'Nimbark Realty | Find Your Perfect Property in Ahmedabad',
    description: DESCRIPTION,
    images: [
      {
        url: '/og-image.png', // 1200x630 image public/ ma muko
        width: 1200,
        height: 630,
        alt: 'Nimbark Realty - Property in Ahmedabad',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nimbark Realty | Property in Ahmedabad',
    description: DESCRIPTION,
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    google: 'GOOGLE_SEARCH_CONSOLE_TOKEN', // Search Console ma thi malse
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#071113' },
  ],
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'RealEstateAgent',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/nimbark-logo-mark.png`,
      image: `${SITE_URL}/og-image.png`,
      description: DESCRIPTION,
      telephone: '+91-XXXXXXXXXX', // real number
      email: 'info@yourdomain.com', // real email
      priceRange: '₹₹',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'YOUR OFFICE ADDRESS',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        postalCode: '380000',
        addressCountry: 'IN',
      },
      areaServed: { '@type': 'City', name: 'Ahmedabad' },
      sameAs: [
        // 'https://www.instagram.com/...',
        // 'https://www.facebook.com/...',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-IN"
      className={`light ${geistSans.variable} ${geistMono.variable} bg-background`}
    >
      <head>
        <link rel="preload" href="/nimbark-logo-mark.png" as="image" type="image/png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}