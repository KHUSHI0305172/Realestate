"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore"
import { db } from "@/lib/firebase"
import {
  ArrowLeft, ArrowRight, Bath, BedDouble, Building2, CalendarDays, CheckCircle2,
  ChevronRight, CircleParking, Download, Dumbbell, Eye, Home, MapPin, Maximize2,
  MessageCircle, Phone, ShieldCheck, Share2, Sofa, Sun, Trees, Waves, Wifi, X, Zap,
} from "lucide-react"
import { telLink, whatsappLink } from "@/lib/contact-info"
import { ScheduleVisitDialog } from "@/components/schedule-visit-dialog"

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const PROPERTY_COLLECTIONS = ["properties"]
const PLACEHOLDER = "/placeholder.svg"

// Shown in the Contact box when the property hides the agent's own contact.
// Put your company email here, e.g. "info@yourdomain.com". Leave "" to show nothing.
const COMPANY_EMAIL = ""

// Admin panel "Visible to users" toggle (saved as a boolean in Firestore)
const VISIBILITY_FIELD = "status"
const FALLBACK_VISIBILITY_KEYS = [
  "isVisibleToUsers", "visible", "isVisible", "visibleOnWebsite", "showOnWebsite",
  "published", "isPublished", "isPublic", "public",
]
const HIDDEN_STATUSES = ["pending", "rejected", "draft", "hidden", "inactive", "sold"]

/* ------------------------------------------------------------------ */
/*  Generic helpers                                                    */
/* ------------------------------------------------------------------ */

type Doc = Record<string, any>

function isTruthy(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value !== 0
  if (typeof value === "string") {
    return ["true", "yes", "1", "on", "visible", "published"].includes(value.trim().toLowerCase())
  }
  return false
}

function isVisibleToUsers(d: Doc): boolean {
  if (HIDDEN_STATUSES.includes(String(d.status ?? "").trim().toLowerCase())) return false
  const main = d[VISIBILITY_FIELD]
  if (main !== undefined && main !== null && main !== "") return isTruthy(main)
  const present = FALLBACK_VISIBILITY_KEYS.filter((k) => d[k] !== undefined && d[k] !== null && d[k] !== "")
  if (present.length === 0) return false
  return present.every((k) => isTruthy(d[k]))
}

const SALE_WORDS = /\b(sale|sell|selling|buy|resale)\b/i
const RENT_WORDS = /\b(rent|rental|lease)\b/i
const PURPOSE_KEYS = [
  "badge", "listingFor", "listingType", "purpose", "propertyFor", "for", "forType",
  "availableFor", "offerType", "transactionType", "dealType", "category", "mode", "type", "status",
]

function listingKind(d: Doc): "rent" | "sale" {
  for (const k of PURPOSE_KEYS) {
    const v = d[k]
    if (typeof v !== "string") continue
    if (RENT_WORDS.test(v)) return "rent"
    if (SALE_WORDS.test(v)) return "sale"
  }
  for (const [k, v] of Object.entries(d)) {
    if (PURPOSE_KEYS.includes(k) || typeof v !== "string" || v.length > 30) continue
    if (RENT_WORDS.test(v)) return "rent"
    if (SALE_WORDS.test(v)) return "sale"
  }
  return "sale"
}

function pick(d: Doc, keys: string[]): unknown {
  for (const k of keys) {
    if (d[k] !== undefined && d[k] !== null && d[k] !== "") return d[k]
  }
  return undefined
}

function toNumber(value: unknown): number {
  if (typeof value === "number") return isFinite(value) ? value : 0
  const s = String(value ?? "").toLowerCase()
  const n = parseFloat(s.replace(/,/g, "").replace(/[^\d.]/g, ""))
  if (!isFinite(n)) return 0
  if (/\bcr|crore/.test(s)) return n * 10000000
  if (/\blakh|\blac|\bl\b/.test(s)) return n * 100000
  return n
}

function pretty(v: unknown): string {
  const s = String(v ?? "").trim()
  if (!s) return ""
  return s
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ")
}

function str(v: unknown): string {
  if (v === undefined || v === null || v === "") return ""
  if (typeof v === "boolean") return v ? "Yes" : "No"
  if (typeof v === "number") return v ? String(v) : ""
  return String(v).trim()
}

function inr(n: number) {
  return `\u20B9${n.toLocaleString("en-IN")}`
}

function money(v: unknown): string {
  if (v === undefined || v === null || v === "") return ""
  if (typeof v === "number") return v ? inr(v) : ""
  const s = String(v).trim()
  if (/^[\d,.\s]+$/.test(s)) {
    const n = toNumber(s)
    return n ? inr(n) : ""
  }
  return s
}

function unitLabel(unit: unknown): string {
  const s = String(unit ?? "").trim()
  if (!s || /sq\.?\s*f(ee)?t|sqft/i.test(s)) return "sq.ft."
  return s
}

function fmtArea(v: unknown, unit: unknown): string {
  const n = toNumber(v)
  return n ? `${n.toLocaleString("en-IN")} ${unitLabel(unit)}` : ""
}

function fmtDate(v: unknown): string {
  if (!v) return ""
  let date: Date | null = null
  if (typeof v === "object" && typeof (v as any).toDate === "function") date = (v as any).toDate()
  else if (typeof v === "string" || typeof v === "number") {
    const parsed = new Date(v)
    if (!isNaN(parsed.getTime())) date = parsed
    else return String(v)
  }
  return date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""
}

function toList(v: unknown): string[] {
  if (!v) return []
  if (Array.isArray(v)) {
    return v
      .map((x) => {
        if (typeof x === "string") return x
        if (x && typeof x === "object") {
          const o = x as any
          const name = String(o.name ?? o.title ?? o.label ?? o.value ?? "").trim()
          const dist = String(o.distance ?? "").trim()
          return dist && name ? `${name} (${dist})` : name
        }
        return String(x ?? "")
      })
      .map((s) => s.trim())
      .filter(Boolean)
  }
  if (typeof v === "string") return v.split(/[\n,|]+/).map((s) => s.trim()).filter(Boolean)
  if (typeof v === "object") {
    return Object.entries(v as Record<string, unknown>)
      .filter(([, val]) => isTruthy(val))
      .map(([k]) => pretty(k))
  }
  return []
}

/* ---------- Images ---------- */

const IMG_EXT = /\.(png|jpe?g|webp|avif|gif|svg)(\?|#|$)/i
const IMG_HOST = /(cloudinary\.com|firebasestorage\.googleapis\.com|storage\.googleapis\.com)/i

function looksLikeImage(s: string): boolean {
  const t = s.trim()
  if (/^https?:\/\//i.test(t)) return IMG_EXT.test(t) || IMG_HOST.test(t)
  return /^\/?[\w\-./ %]+\.(png|jpe?g|webp|avif|gif|svg)$/i.test(t)
}

function deepFindImage(v: unknown, depth = 0): string {
  if (depth > 4 || v === null || v === undefined) return ""
  if (typeof v === "string") return looksLikeImage(v) ? v.trim() : ""
  if (Array.isArray(v)) {
    for (const item of v) {
      const r = deepFindImage(item, depth + 1)
      if (r) return r
    }
    return ""
  }
  if (typeof v === "object") {
    for (const val of Object.values(v as Record<string, unknown>)) {
      const r = deepFindImage(val, depth + 1)
      if (r) return r
    }
  }
  return ""
}

function toUrl(v: unknown): string {
  if (!v) return ""
  if (typeof v === "string") return v.trim()
  if (typeof v === "object") {
    const o = v as any
    return String(o.url ?? o.src ?? o.downloadURL ?? o.secure_url ?? "").trim()
  }
  return ""
}

function fixUrl(url: string): string {
  if (!/^https?:\/\//i.test(url) && !url.startsWith("/")) return `/${url}`
  return url
}

function getImages(d: Doc): string[] {
  const out: string[] = []
  const push = (v: unknown) => {
    const u = toUrl(v)
    if (u) out.push(fixUrl(u))
  }
  push(d.imageUrl)
  for (const key of ["images", "imageUrls", "photos", "photoUrls", "gallery"]) {
    const v = d[key]
    if (Array.isArray(v)) v.forEach(push)
    else if (typeof v === "string") push(v)
  }
  const path = toUrl(d.imagePath)
  if (/^https?:\/\//i.test(path)) out.push(path)
  if (out.length === 0) {
    const deep = deepFindImage(d)
    if (deep) out.push(fixUrl(deep))
  }
  return Array.from(new Set(out))
}

/* ------------------------------------------------------------------ */
/*  View model                                                         */
/* ------------------------------------------------------------------ */

type Highlight = { icon: React.ElementType; title: string; sub: string }
type Fact = { icon: React.ElementType; text: string }

type View = {
  id: string
  slug: string
  kind: "rent" | "sale"
  title: string
  images: string[]
  city: string
  place: string
  titleLocation: string
  line1: string
  line2: string
  mapQuery: string
  mapsLink: string
  hidePrice: boolean
  priceNumber: number
  priceText: string
  priceSub: string
  facts: Fact[]
  strip: Highlight[]
  description: string
  keyHighlights: string[]
  amenities: string[]
  details: [string, string][]
  floorPlanUrl: string
  featured: boolean
  verified: boolean
  areaText: string
  beds: number
  baths: number
  agentName: string
  showAgent: boolean
  agentPhone: string
  agentEmail: string
  agentPhoto: string
  agentRole: string
  agentExperience: string
}

const DASH = "—"

function uniq(list: string[]) {
  return Array.from(new Set(list.filter(Boolean)))
}

function ordinal(v: unknown): string {
  if (v === 0 || v === "0") return "Ground Floor"
  const s = str(v)
  if (!s) return ""
  const n = Number(s)
  if (!Number.isInteger(n)) return s
  const j = n % 10
  const k = n % 100
  const suf = j === 1 && k !== 11 ? "st" : j === 2 && k !== 12 ? "nd" : j === 3 && k !== 13 ? "rd" : "th"
  return `${n}${suf} Floor`
}

function buildView(id: string, d: Doc): View {
  const kind = listingKind(d)
  const title = str(d.title) || "Property"

  const bhk = String(pick(d, ["configuration", "propertyType", "type"]) ?? title).match(/(\d)\s*bhk/i)?.[1]
  const beds = toNumber(pick(d, ["bedrooms", "beds", "bedroom", "bhk"])) || Number(bhk) || 0
  const baths = toNumber(pick(d, ["bathrooms", "baths", "bathroom"]))
  const balconies = toNumber(pick(d, ["balconies", "balcony"]))

  const areaText = fmtArea(pick(d, ["area", "areaSqft", "sqft", "builtUpArea", "superBuiltUpArea"]), d.areaUnit)
  const carpetText = fmtArea(d.carpetArea, d.areaUnit)

  const showExact = isTruthy(d.showExactAddress)
  const line1 = uniq([str(d.location), str(d.city)]).join(", ") || "Ahmedabad"
  const line2 = [str(d.state), str(d.pincode)].filter(Boolean).join(" ")
  const titleLocation = uniq([str(d.location), str(d.city), str(d.state)]).join(", ") || line1
  const lat = toNumber(d.latitude)
  const lng = toNumber(d.longitude)
  const areaQuery = uniq([str(d.location), str(d.city), str(d.state), str(d.pincode)]).join(", ")
  const mapQuery =
    showExact && lat && lng ? `${lat},${lng}` : showExact && str(d.fullAddress) ? str(d.fullAddress) : areaQuery || "Ahmedabad"
  const mapsLink =
    showExact && str(d.googleMapsLink)
      ? str(d.googleMapsLink)
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`

  const hidePrice = isTruthy(d.hidePrice)
  const priceNumber = toNumber(d.price ?? d.budget)
  let priceText = "Price on request"
  let priceSub = ""
  if (!hidePrice && priceNumber) {
    priceText = inr(priceNumber)
    if (kind === "rent") {
      const dep = money(d.deposit)
      priceSub = dep ? `(Security deposit ${dep})` : "(Per Month)"
    } else {
      priceSub = "(All Inclusive)"
    }
  }

  const possession = pretty(pick(d, ["possession", "propertyStatus"]))
  const furnishing = pretty(d.furnishing)
  const facing = pretty(d.facing)
  const parking = pretty(d.parkingType)
  const age = str(d.propertyAge)
  const availableFrom = fmtDate(d.availableFrom)

  const facts: Fact[] = [
    { icon: BedDouble, text: beds ? `${beds} ${beds === 1 ? "Bedroom" : "Bedrooms"}` : `Bedrooms ${DASH}` },
    { icon: Bath, text: baths ? `${baths} ${baths === 1 ? "Bathroom" : "Bathrooms"}` : `Bathrooms ${DASH}` },
    { icon: Maximize2, text: areaText || carpetText || `Area ${DASH}` },
    { icon: Home, text: balconies ? `${balconies} ${balconies === 1 ? "Balcony" : "Balconies"}` : `Balcony ${DASH}` },
    { icon: CheckCircle2, text: possession || `Possession ${DASH}` },
    {
      icon: CalendarDays,
      text: availableFrom ? `From ${availableFrom}` : d.available === true ? "Available Now" : `Availability ${DASH}`,
    },
  ]

  const strip: Highlight[] = [
    { icon: Sofa, title: furnishing || DASH, sub: "Furnishing" },
    { icon: Sun, title: facing ? `${facing} Facing` : DASH, sub: "Orientation" },
    { icon: Building2, title: pretty(d.propertyType) || DASH, sub: "Property Type" },
    { icon: CircleParking, title: parking || DASH, sub: "Parking" },
    kind === "rent"
      ? { icon: Home, title: pretty(d.tenantPreference) || DASH, sub: "Tenant Preference" }
      : { icon: Home, title: age || DASH, sub: "Property Age" },
  ]

  const amenities = uniq([
    ...toList(d.amenities),
    ...(isTruthy(d.lift) ? ["Lift"] : []),
    ...(isTruthy(d.waterSupply24x7) ? ["24×7 Water Supply"] : []),
    ...(isTruthy(d.gasLine) ? ["Gas Line"] : []),
    ...(isTruthy(d.petAllowed) ? ["Pets Allowed"] : []),
  ])

  const details: [string, string][] = [
    ["Property Type", pretty(d.propertyType)],
    ["Configuration", str(d.configuration) || (bhk ? `${bhk} BHK` : "")],
    ["Super Built-up Area", areaText],
    ["Carpet Area", carpetText],
    ["Bathrooms", baths ? String(baths) : ""],
    ["Balcony", balconies ? String(balconies) : ""],
    ["Floor", ordinal(d.floorNumber)],
    ["Total Floors", str(d.totalFloors)],
    ["Furnishing", furnishing],
    ["Possession", possession],
    ["RERA ID", str(d.reraId)],
  ].map(([k, val]) => [k, val || DASH]) as [string, string][]

  return {
    id,
    slug: str(d.slug) || id,
    kind,
    title,
    images: getImages(d),
    city: str(d.city) || "Ahmedabad",
    place: str(d.location) || str(d.city) || "Listing",
    titleLocation,
    line1,
    line2,
    mapQuery,
    mapsLink,
    hidePrice,
    priceNumber,
    priceText,
    priceSub,
    facts,
    strip,
    description: str(d.description) || str(d.shortDescription),
    keyHighlights: toList(d.keyHighlights),
    amenities,
    details,
    floorPlanUrl: toUrl(d.floorPlanUrl),
    featured: isTruthy(d.featured),
    verified: isTruthy(d.verified),
    areaText: areaText || carpetText,
    beds,
    baths,
    agentName: str(d.agentName),
    showAgent: isTruthy(d.showAgentContact),
    agentPhone: str(d.agentPhone),
    agentEmail: str(pick(d, ["agentEmail", "agentMail", "agentEmailId"])),
    agentPhoto: toUrl(pick(d, ["agentPhoto", "agentImage", "agentAvatar", "agentPhotoUrl"])),
    agentRole: str(pick(d, ["agentRole", "agentDesignation", "agentTitle"])),
    agentExperience: str(pick(d, ["agentExperience", "agentYears"])),
  }
}

/* ------------------------------------------------------------------ */
/*  Firestore                                                          */
/* ------------------------------------------------------------------ */

async function fetchProperty(slug: string): Promise<{ id: string; d: Doc } | null> {
  for (const name of PROPERTY_COLLECTIONS) {
    const snap = await getDocs(query(collection(db, name), where("slug", "==", slug), limit(1)))
    if (!snap.empty) return { id: snap.docs[0].id, d: snap.docs[0].data() as Doc }
    const byId = await getDoc(doc(db, name, slug))
    if (byId.exists()) return { id: byId.id, d: byId.data() as Doc }
  }
  return null
}

type SimilarCard = {
  slug: string
  name: string
  image: string
  location: string
  price: string
  beds: string
  baths: string
  area: string
  kind: "rent" | "sale"
}

async function fetchSimilar(current: View, currentDoc: Doc): Promise<SimilarCard[]> {
  const snaps = await Promise.all(PROPERTY_COLLECTIONS.map((name) => getDocs(collection(db, name))))
  const rows = snaps
    .flatMap((snap) => snap.docs.map((x) => ({ id: x.id, d: x.data() as Doc })))
    .filter(({ id, d }) => id !== current.id && isVisibleToUsers(d) && listingKind(d) === current.kind)

  const place = str(currentDoc.location).toLowerCase()
  const city = str(currentDoc.city).toLowerCase()
  const score = (d: Doc) =>
    (place && str(d.location).toLowerCase() === place ? 2 : 0) + (city && str(d.city).toLowerCase() === city ? 1 : 0)

  return rows
    .sort((a, b) => score(b.d) - score(a.d))
    .slice(0, 3)
    .map(({ id, d }) => {
      const v = buildView(id, d)
      const price =
        v.hidePrice || !v.priceNumber ? "Price on request" : v.kind === "rent" ? `${inr(v.priceNumber)} / month` : inr(v.priceNumber)
      return {
        slug: v.slug,
        name: v.title,
        image: v.images[0] || PLACEHOLDER,
        location: v.line1,
        price,
        beds: v.beds ? `${v.beds} Beds` : `${DASH} Beds`,
        baths: v.baths ? `${v.baths} Baths` : `${DASH} Baths`,
        area: v.areaText || DASH,
        kind: v.kind,
      }
    })
}

/* ------------------------------------------------------------------ */
/*  Small UI pieces (same look as the original page)                   */
/* ------------------------------------------------------------------ */

function amenityIcon(label: string): React.ElementType {
  const s = label.toLowerCase()
  if (/club/.test(s)) return Building2
  if (/gym|fitness/.test(s)) return Dumbbell
  if (/pool|swim/.test(s)) return Waves
  if (/play|child|kid/.test(s)) return Trees
  if (/garden|\bpark\b|landscap/.test(s)) return Trees
  if (/secur|guard|gated/.test(s)) return ShieldCheck
  if (/power|backup|generator|electric/.test(s)) return Zap
  if (/cctv|camera|surveil/.test(s)) return Eye
  if (/park/.test(s)) return CircleParking
  if (/wifi|internet|broadband/.test(s)) return Wifi
  if (/lift|elevator/.test(s)) return Building2
  return CheckCircle2
}

function Button({
  children,
  className = "",
  onClick,
  href,
  external,
}: {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  href?: string
  external?: boolean
}) {
  const cls = `flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold transition-opacity hover:opacity-85 ${className}`
  if (href) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  )
}

function SafeImg({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [url, setUrl] = useState(src)
  useEffect(() => setUrl(src), [src])
  return <img src={url} alt={alt} className={className} onError={() => setUrl(PLACEHOLDER)} />
}

function Info({ icon: Icon, title, sub }: Highlight) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="h-7 w-7 shrink-0 text-accent" />
      <div>
        <p className="text-xs font-semibold">{title}</p>
        <p className="mt-1 text-[10px] text-muted-foreground">{sub}</p>
      </div>
    </div>
  )
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="section-title">{title}</h2>
      {children}
    </section>
  )
}

function Skeleton() {
  return (
    <main className="min-h-screen bg-[#F4EFE8] pb-14">
      <div className="mx-auto w-full max-w-[1500px] animate-pulse px-4 pt-5 sm:px-5 lg:px-6">
        <div className="h-4 w-64 rounded bg-secondary/60" />
        <div className="mt-5 h-8 w-2/3 rounded bg-secondary/60" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.75fr_0.85fr]">
          <div className="aspect-[1.7] rounded-xl bg-secondary/60" />
          <div className="min-h-[420px] rounded-xl bg-secondary/60" />
        </div>
      </div>
    </main>
  )
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4EFE8] px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{text}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/buy" className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
            Browse Buy
          </Link>
          <Link href="/rent" className="rounded-md border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground">
            Browse Rent
          </Link>
        </div>
      </div>
    </main>
  )
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Page() {
  const params = useParams()
  const raw = params?.slug as string | string[] | undefined
  const slug = decodeURIComponent((Array.isArray(raw) ? raw[0] : raw) ?? "")

  const [view, setView] = useState<View | null>(null)
  const [similar, setSimilar] = useState<SimilarCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [active, setActive] = useState(0)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError("")
      try {
        const found = slug ? await fetchProperty(slug) : null
        if (!found || !isVisibleToUsers(found.d)) {
          if (!cancelled) setView(null)
          return
        }
        const v = buildView(found.id, found.d)
        if (!cancelled) {
          setView(v)
          setActive(0)
        }
        try {
          const sim = await fetchSimilar(v, found.d)
          if (!cancelled) setSimilar(sim)
        } catch (e) {
          console.error("Failed to load similar properties", e)
        }
      } catch (e: any) {
        console.error("Failed to load property", e)
        if (!cancelled) setError(`Unable to load property: ${e?.message ?? "unknown error"}`)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) return <Skeleton />
  if (error) return <Message title="Something went wrong" text={error} />
  if (!view) {
    return <Message title="Property not found" text="This property is not available right now. It may have been removed or hidden." />
  }

  const v = view
  const gallery = v.images.length ? v.images : [PLACEHOLDER]
  const current = gallery[Math.min(active, gallery.length - 1)]
  const isRent = v.kind === "rent"
  const listHref = isRent ? "/rent" : "/buy"

  // Agent card: use the agent's own contact only when the admin allows it
  const phoneDigits = v.agentPhone.replace(/\D/g, "")
  const useAgent = v.showAgent && !!phoneDigits
  const agentCallHref = useAgent ? `tel:${v.agentPhone.replace(/\s+/g, "")}` : telLink
  const agentWaHref = useAgent
    ? `https://wa.me/${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}`
    : whatsappLink
  const showAgentName = v.showAgent && !!v.agentName
  const contactName = showAgentName ? v.agentName : "Nimbark Realty"
  const emailToShow = v.showAgent && v.agentEmail ? v.agentEmail : COMPANY_EMAIL
  const initials = contactName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: v.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* sharing cancelled */
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EFE8] pb-14">
      <div className="mx-auto w-full max-w-[1500px] px-4 pt-5 sm:px-5 lg:px-6">
        <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><span>Home</span><ChevronRight className="h-3 w-3" /><span>{isRent ? "Rent" : "Buy"}</span><ChevronRight className="h-3 w-3" /><span>{v.city}</span><ChevronRight className="h-3 w-3" /><span>{v.place}</span><ChevronRight className="h-3 w-3" /><strong className="text-foreground">Property Details</strong></div>
        <div className="mb-4 grid items-center gap-x-4 gap-y-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="min-w-0"><h1 className="text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl">{v.title}</h1><p className="mt-2 flex items-start gap-1.5 text-sm leading-5 text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span>{v.titleLocation}</span></p></div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3"><span className="inline-flex h-9 items-center rounded-md bg-accent px-3 text-[13px] font-semibold leading-none text-accent-foreground shadow-sm sm:px-3.5">{isRent ? "For Rent" : "For Sale"}</span>{v.verified && <span className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md bg-card px-2.5 text-[12px] font-medium leading-none text-foreground shadow-sm sm:bg-transparent sm:px-0 sm:text-[13px] sm:shadow-none"><ShieldCheck className="h-4 w-4 shrink-0 text-accent" />Verified Property</span>}<Button onClick={share} className="h-9 min-w-[72px] shrink-0 rounded-md border border-border bg-card px-3.5 py-1 text-[13px] font-medium leading-none text-muted-foreground shadow-none"><Share2 className="h-4 w-4 text-accent" />{copied ? "Copied!" : "Share"}</Button></div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.75fr_0.85fr]">
          <div>
            <div role="button" tabIndex={0} onClick={() => setPreviewImage(current)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setPreviewImage(current) }} className="relative block aspect-[1.7] w-full overflow-hidden rounded-xl bg-muted"><SafeImg src={current} alt={v.title} className="h-full w-full cursor-zoom-in object-cover" />{v.featured && <span className="absolute left-4 top-4 rounded bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">Featured</span>}{gallery.length > 1 && <><button onClick={(e) => { e.stopPropagation(); setActive((active + gallery.length - 1) % gallery.length) }} className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-card text-foreground"><ArrowLeft className="h-4 w-4" /></button><button onClick={(e) => { e.stopPropagation(); setActive((active + 1) % gallery.length) }} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-card text-foreground"><ArrowRight className="h-4 w-4" /></button></>}<span className="absolute bottom-3 right-3 rounded bg-card px-3 py-2 text-xs font-semibold">{active + 1} / {gallery.length}</span></div>
            <div className="mt-2 grid grid-cols-6 gap-2">{gallery.slice(0, 6).map((image, i) => <button key={i} onClick={() => setActive(i)} className={`relative aspect-[1.25] overflow-hidden rounded-md ${active === i ? "ring-2 ring-accent" : ""}`}><SafeImg src={image} alt={`Property view ${i + 1}`} className="h-full w-full object-cover" />{i === 5 && gallery.length > 6 && <span className="absolute inset-0 flex items-center justify-center bg-primary/65 text-lg font-bold text-primary-foreground">+{gallery.length - 6}</span>}</button>)}</div>
          </div>
          <aside className="self-start flex h-fit min-h-[570px] flex-col rounded-xl border border-border bg-card p-5 shadow-sm"><p className="text-2xl font-bold">{v.priceText}{isRent && !v.hidePrice && v.priceNumber ? <span className="text-sm font-medium text-muted-foreground"> / month</span> : null}</p>{v.priceSub && <p className="mt-1 text-xs text-muted-foreground">{v.priceSub}</p>}<div className="mt-5 border-b border-border pb-4 text-sm"><p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" /><span>{v.line1}{v.line2 && <><br /><span className="text-xs text-muted-foreground">{v.line2}</span></>}</span></p></div><div className="grid grid-cols-2 gap-y-4 border-b border-border py-5 text-xs">{v.facts.map(({ icon: Icon, text }) => <span key={text} className="flex gap-2"><Icon className="h-4 w-4" />{text}</span>)}</div><div className="mt-16 space-y-2"><a href={telLink} aria-label="Call Nimbark Realty" className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-85"><Phone className="h-4 w-4 text-accent" />Call Now</a><a href={whatsappLink} target="_blank" rel="noopener noreferrer" aria-label="Chat with Nimbark Realty on WhatsApp" className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-semibold text-foreground transition-opacity hover:opacity-85"><MessageCircle className="h-4 w-4" />Chat on WhatsApp</a><ScheduleVisitDialog property={{ slug: v.slug, title: v.title, location: [v.line1, v.line2].filter(Boolean).join(" "), price: v.hidePrice || !v.priceNumber ? "On request" : v.priceNumber.toLocaleString("en-IN") }} /></div><p className="mt-3 text-center text-xs text-muted-foreground">◉ Response within 15 minutes</p></aside>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-5">{v.strip.map((h) => <Info key={h.sub} {...h} />)}</div>

        <div className="mt-7 grid gap-8 border-b border-border pb-8 lg:grid-cols-[1.2fr_1fr_1fr]"><section><h2 className="section-title">Overview</h2><p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{v.description || "Contact us for more details about this property."}</p><ul className="mt-5 space-y-3 text-sm">{v.keyHighlights.map(x => <li key={x} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />{x}</li>)}</ul></section><section className="lg:border-l lg:border-border lg:pl-6"><h2 className="section-title">Amenities</h2>{v.amenities.length > 0 ? <div className="mt-4 grid grid-cols-3 gap-2">{v.amenities.map((label) => { const Icon = amenityIcon(label); return <div key={label} className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-md bg-[#F4EFE8] px-1 text-center text-[10px] text-muted-foreground"><Icon className="h-5 w-5 text-accent" /><span>{label}</span></div> })}</div> : <p className="mt-4 text-sm text-muted-foreground">No amenities listed.</p>}</section><section className="lg:border-l lg:border-border lg:pl-6"><h2 className="section-title">Property Details</h2><dl className="mt-4 space-y-2 text-xs">{v.details.map(([key, value]) => <div key={key} className="grid grid-cols-[1fr_1fr] gap-3"><dt className="text-muted-foreground">{key}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl></section></div>

        <div className="mt-7 grid gap-7 lg:grid-cols-2"><Box title="Floor Plan">{v.floorPlanUrl ? <><button type="button" onClick={() => setPreviewImage(v.floorPlanUrl)} className="group h-44 w-full overflow-hidden rounded-md bg-[#F4EFE8]"><SafeImg src={v.floorPlanUrl} alt={`${v.title} floor plan preview`} className="h-full w-full object-cover transition-transform group-hover:scale-105" /></button><Button href={v.floorPlanUrl} external className="mt-3 w-full border border-border bg-card py-2"><Download className="h-4 w-4" />Download Floor Plan</Button></> : <div className="flex h-44 w-full items-center justify-center rounded-md bg-[#F4EFE8] text-xs text-muted-foreground">Floor plan not available</div>}</Box><Box title="Location"><div className="h-44 overflow-hidden rounded-md bg-[#F4EFE8]"><iframe title={`${v.line1} location map`} src={`https://www.google.com/maps?q=${encodeURIComponent(v.mapQuery)}&output=embed`} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div><Button href={v.mapsLink} external className="mt-3 w-full border border-border bg-card py-2">View on Google Maps <ArrowRight className="h-4 w-4" /></Button></Box></div>

        <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_285px]"><section><div className="flex items-center justify-between"><h2 className="section-title">Similar Properties</h2><a href={listHref} className="text-xs font-semibold text-muted-foreground">View All Properties <ArrowRight className="inline h-3 w-3" /></a></div>{similar.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No similar properties available right now.</p> : <div className="mt-4 grid gap-4 sm:grid-cols-3">{similar.map((property) => <Link key={property.slug} href={`/property/${property.slug}`} className="block overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md"><div className="relative h-28 bg-muted"><SafeImg src={property.image} alt={property.name} className="h-full w-full object-cover" /><span className="absolute left-2 top-2 rounded bg-accent px-2 py-1 text-[10px] font-semibold text-accent-foreground">{property.kind === "rent" ? "For Rent" : "For Sale"}</span></div><div className="p-3"><p className="text-xs font-bold text-foreground">{property.name}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground"><MapPin className="h-3 w-3 text-accent" />{property.location}</p><p className="mt-2 text-xs font-bold text-accent">{property.price}</p><div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-[9px] text-muted-foreground"><span className="flex items-center gap-1"><BedDouble className="h-3 w-3" />{property.beds}</span><span className="flex items-center gap-1"><Bath className="h-3 w-3" />{property.baths}</span><span className="flex items-center gap-1"><Maximize2 className="h-3 w-3" />{property.area}</span></div></div></Link>)}</div>}</section><aside className="rounded-xl border border-border bg-card p-5"><h2 className="section-title">Contact Agent</h2><div className="mt-4 flex items-center gap-3">{showAgentName && v.agentPhoto ? <img src={v.agentPhoto} alt={v.agentName} className="h-12 w-12 rounded-full object-cover object-top" /> : <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-accent">{initials}</div>}<div><p className="text-sm font-bold">{contactName}</p><p className="text-xs text-muted-foreground">{showAgentName ? v.agentRole || "Property Consultant" : "Verified listings. Transparent process."}</p>{showAgentName && v.agentExperience && <p className="text-xs text-muted-foreground">{v.agentExperience}</p>}</div></div>{v.showAgent && v.agentPhone && <p className="mt-4 text-xs text-muted-foreground"><Phone className="mr-2 inline h-3.5 w-3.5 text-accent" />{v.agentPhone}</p>}{emailToShow && <p className="mt-2 break-all text-xs text-muted-foreground"><span className="mr-2 text-accent">✉</span><a href={`mailto:${emailToShow}`}>{emailToShow}</a></p>}<Button href={agentCallHref} className="mt-4 w-full bg-primary py-2 text-primary-foreground"><Phone className="h-4 w-4 text-accent" />{showAgentName ? `Call ${v.agentName.split(" ")[0]}` : "Call Now"}</Button><Button href={agentWaHref} external className="mt-2 w-full border border-border bg-card py-2 text-foreground"><MessageCircle className="h-4 w-4 text-accent" />Chat on WhatsApp</Button></aside>        </div>

        <section className="mt-8 flex flex-col gap-5 rounded-2xl bg-primary px-6 py-5 text-primary-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-8"><div className="flex items-center gap-4"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-accent/60 bg-primary-foreground/10"><Home className="h-7 w-7 text-accent" /></div><div><h2 className="text-base font-bold text-accent md:text-lg">Looking to Buy, Sell or Rent?</h2><p className="mt-1 text-xs text-primary-foreground/80">List with Nimbark Realty and connect with genuine buyers.</p></div></div><Link href="/contact#list-property" className="shrink-0"><Button className="w-full bg-accent px-5 py-3 text-xs text-accent-foreground sm:w-auto">List Your Property <ArrowRight className="h-4 w-4" /></Button></Link></section>
      </div>
      {previewImage && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Image preview" onClick={() => setPreviewImage(null)}><button type="button" aria-label="Close image preview" onClick={() => setPreviewImage(null)} className="absolute right-4 top-4 rounded-full bg-card p-2 text-foreground shadow-lg"><X className="h-5 w-5" /></button><img src={previewImage} alt="Enlarged property view" className="max-h-[90vh] max-w-full rounded-lg object-contain" onClick={(event) => event.stopPropagation()} /></div>}
    </main>
  )
}

// The property page intentionally reuses the global SiteHeader and SiteFooter from the root layout.