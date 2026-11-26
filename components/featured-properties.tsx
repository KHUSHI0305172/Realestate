"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams, useRouter } from "next/navigation"
import { MapPin, BedDouble, Bath, Maximize, ArrowRight, SearchX } from "lucide-react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { properties } from "@/lib/properties"
import type { Property } from "@/lib/properties"

/* ------------------------------------------------------------------ */
/*  Settings                                                           */
/* ------------------------------------------------------------------ */

// true  -> if no visible property exists in Firebase, show old static cards
// false -> show only real Firebase properties (empty section if none)
const SHOW_STATIC_WHEN_EMPTY = false

/* ------------------------------------------------------------------ */
/*  Firebase -> Property                                               */
/* ------------------------------------------------------------------ */

const HIDDEN_STATUSES = ["pending", "rejected", "draft", "hidden", "inactive", "false", "off", "0"]
const SHOWN_STATUSES = ["approved", "active", "published", "live", "visible", "true", "on", "1"]
const VISIBILITY_KEYS = [
  "visibleToUsers", "isVisibleToUsers", "visible", "isVisible", "visibleOnWebsite", "showOnWebsite",
  "published", "isPublished", "isPublic", "public", "isActive",
]

function isTruthy(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value !== 0
  if (typeof value === "string") {
    return ["true", "yes", "1", "on", "visible", "published", "active"].includes(value.trim().toLowerCase())
  }
  return false
}

// Admin panel "Visible to users" switch:
//  - saved as `status: true/false` (boolean)  -> used directly
//  - or as a text status (approved / pending ...)
//  - or as another visible/published style field
function isVisibleToUsers(d: Record<string, any>): boolean {
  // 1) status saved as boolean
  if (typeof d.status === "boolean") return d.status

  // 2) status saved as text
  const status = String(d.status ?? "").trim().toLowerCase()
  if (status && HIDDEN_STATUSES.includes(status)) return false

  // 3) other switch fields (any key containing "visible" / "publish")
  const keys = Object.keys(d).filter(
    (k) =>
      (VISIBILITY_KEYS.includes(k) || /visible|publish/i.test(k)) &&
      d[k] !== undefined &&
      d[k] !== null &&
      d[k] !== ""
  )
  if (keys.length > 0) return keys.every((k) => isTruthy(d[k]))

  // 4) no switch field at all: visible only if status text says so
  return SHOWN_STATUSES.includes(status)
}

function toText(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined
  return String(value)
}

function formatPrice(value: unknown): string {
  if (typeof value === "number") return `₹${new Intl.NumberFormat("en-IN").format(value)}`
  const text = String(value ?? "")
  // numeric string like "22000" -> ₹22,000
  if (/^\d+$/.test(text)) return `₹${new Intl.NumberFormat("en-IN").format(Number(text))}`
  return text
}

function pick(d: Record<string, any>, keys: string[]): unknown {
  for (const k of keys) {
    if (d[k] !== undefined && d[k] !== null && d[k] !== "" && d[k] !== 0) return d[k]
  }
  return undefined
}

function withUnit(value: unknown, one: string, many: string): string | undefined {
  const text = toText(value)
  if (!text) return undefined
  if (!/^[\d,.]+$/.test(text)) return text
  return text === "1" ? `1 ${one}` : `${text} ${many}`
}

const SALE_WORDS = /\b(sale|sell|selling|buy|resale)\b/i
const RENT_WORDS = /\b(rent|rental|lease)\b/i
const PURPOSE_KEYS = [
  "badge", "listingFor", "listingType", "purpose", "propertyFor", "for", "forType",
  "availableFor", "offerType", "transactionType", "dealType", "category", "mode", "type",
]

function isSaleDoc(d: Record<string, any>): boolean {
  for (const k of PURPOSE_KEYS) {
    const v = d[k]
    if (typeof v !== "string") continue
    if (SALE_WORDS.test(v)) return true
    if (RENT_WORDS.test(v)) return false
  }
  for (const [k, v] of Object.entries(d)) {
    if (PURPOSE_KEYS.includes(k) || k === "status" || typeof v !== "string" || v.length > 30) continue
    if (SALE_WORDS.test(v)) return true
    if (RENT_WORDS.test(v)) return false
  }
  return false
}

// 3 cards as a mix: Rent, Sale, Rent (newest of each kind first).
function pickMix<T extends { data: Record<string, any> }>(rows: T[]): T[] {
  const rent = rows.filter((r) => !isSaleDoc(r.data))
  const sale = rows.filter((r) => isSaleDoc(r.data))
  const pattern: ("rent" | "sale")[] = ["rent", "sale", "rent"]
  const result: T[] = []
  for (const kind of pattern) {
    const next = kind === "rent" ? rent.shift() ?? sale.shift() : sale.shift() ?? rent.shift()
    if (next) result.push(next)
  }
  return result
}

function firstImage(d: Record<string, any>): string {
  const candidates = [d.image, d.images?.[0], d.photoUrls?.[0], d.photos?.[0], d.imageUrl]
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c
    if (c && typeof c === "object" && typeof c.url === "string") return c.url
  }
  return "/placeholder.svg"
}

function normalize(id: string, d: Record<string, any>): Property {
  const isSale = isSaleDoc(d)
  return {
    slug: d.slug || id,
    title: d.title || "Property",
    location: d.location || d.locality || "",
    image: firstImage(d),
    badge: isSale ? "FOR SALE" : "FOR RENT",
    price: formatPrice(d.price ?? d.budget),
    priceSuffix: d.priceSuffix ?? (isSale ? "" : "/ month"),
    beds:
      withUnit(pick(d, ["beds", "bedrooms", "bedroom", "bed", "bhk"]), "Bed", "Beds") ??
      (/^\d\s*bhk$/i.test(String(d.configuration ?? d.type ?? "").trim())
        ? `${String(d.configuration ?? d.type).trim()[0]} Beds`
        : "—"),
    baths: withUnit(pick(d, ["baths", "bathrooms", "bathroom", "bath"]), "Bath", "Baths") ?? "—",
    area:
      withUnit(
        pick(d, ["area", "areaSqft", "areaSqFt", "sqft", "sqFt", "squareFeet", "squareFt", "sqfeet", "builtUpArea", "carpetArea"]),
        "sq.ft",
        "sq.ft"
      ) ?? "—",
  } as unknown as Property
}

/* ------------------------------------------------------------------ */
/*  Filters (Hero search bar -> URL -> here)                           */
/* ------------------------------------------------------------------ */

type Filters = {
  for: string
  type: string
  bhk: string
  location: string
  budget: string
}

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

const TYPE_PATTERNS: Record<string, RegExp> = {
  flat: /\b(flat|apartment)s?\b/i,
  rowhouse: /\brow[\s-]?house(s)?\b/i,
  pg: /\b(pg|paying[\s-]?guest)\b/i,
  office: /\boffice(s)?\b/i,
  shop: /\bshop(s)?\b/i,
}

function matchesType(d: Record<string, any>, type: string): boolean {
  const pattern = TYPE_PATTERNS[type]
  if (!pattern) return true
  const text = [d.propertyType, d.type, d.category, d.propertyCategory, d.subType, d.title]
    .filter((v) => typeof v === "string")
    .join(" ")
  return pattern.test(text)
}

function getBhk(d: Record<string, any>): number | undefined {
  for (const k of ["bhk", "beds", "bedrooms", "bedroom", "bed", "configuration"]) {
    const v = d[k]
    if (v === undefined || v === null || v === "") continue
    const m = String(v).match(/\d+/)
    if (m) return Number(m[0])
  }
  const m = String(d.title ?? "").match(/(\d+)\s*bhk/i)
  return m ? Number(m[1]) : undefined
}

function matchesBhk(d: Record<string, any>, bhk: string): boolean {
  const wanted = Number((bhk.match(/\d+/) ?? [])[0])
  if (!wanted) return true
  return getBhk(d) === wanted
}

function matchesLocation(d: Record<string, any>, location: string): boolean {
  const text = slugify(String(d.location ?? d.locality ?? d.area ?? ""))
  return text.includes(location)
}

function getPrice(d: Record<string, any>): number | undefined {
  const raw = d.price ?? d.budget
  if (typeof raw === "number") return raw
  const digits = String(raw ?? "").replace(/[^\d]/g, "")
  return digits ? Number(digits) : undefined
}

function matchesBudget(d: Record<string, any>, budget: string): boolean {
  const price = getPrice(d)
  if (price === undefined) return false
  if (budget.endsWith("+")) return price >= Number(budget.slice(0, -1))
  return price <= Number(budget)
}

function matchesFilters(d: Record<string, any>, f: Filters): boolean {
  if (f.for === "buy" && !isSaleDoc(d)) return false
  if (f.for === "rent" && isSaleDoc(d)) return false
  if (f.type && !matchesType(d, f.type)) return false
  if (f.bhk && !matchesBhk(d, f.bhk)) return false
  if (f.location && !matchesLocation(d, f.location)) return false
  if (f.budget && !matchesBudget(d, f.budget)) return false
  return true
}

/* ------------------------------------------------------------------ */
/*  UI                                                                 */
/* ------------------------------------------------------------------ */

function PropertyCard({ p }: { p: Property }) {
  return (
    <Link
      href={`/property/${p.slug}`}
      className="block overflow-hidden rounded-xl border border-border bg-[#F4EFE8]"
    >
      <div className="relative">
        <Image
          src={p.image || "/placeholder.svg"}
          alt={`${p.title} in ${p.location}`}
          width={440}
          height={300}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          quality={72}
          loading="lazy"
          className="h-56 w-full object-cover"
        />
        <span
          className={`absolute left-4 top-4 rounded-md px-3 py-1.5 text-xs font-semibold ${
            p.badge === "FOR SALE" ? "bg-accent text-primary-foreground" : "bg-primary text-primary-foreground"
          }`}
        >
          {p.badge}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-foreground">{p.title}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          {p.location}
        </p>
        <p className="mt-4 text-lg font-bold text-accent">
          {p.price}
          {p.priceSuffix ? (
            <span className="text-sm font-normal text-muted-foreground"> {p.priceSuffix}</span>
          ) : null}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4" />
            {p.beds}
          </span>
          <span className="flex items-center gap-1.5">
            <Bath className="h-4 w-4" />
            {p.baths}
          </span>
          <span className="flex items-center gap-1.5">
            <Maximize className="h-4 w-4" />
            {p.area}
          </span>
        </div>
      </div>
    </Link>
  )
}

// Refresh ni check fakat ek vaar (full page load par) thay e mate
let reloadHandled = false

type Row = { id: string; data: Record<string, any> }

export function FeaturedProperties() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [rows, setRows] = useState<Row[]>([])
  const [fallback, setFallback] = useState<Property[] | null>(null)
  const [loaded, setLoaded] = useState(false)

  // Page refresh (F5 / reload) thay to search filter hatavi do
  useEffect(() => {
    if (reloadHandled) return
    reloadHandled = true

    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
    if (nav?.type === "reload" && window.location.search) {
      router.replace("/", { scroll: false })
    }
  }, [router])

  const filterFor = searchParams.get("for") ?? ""
  const filterType = searchParams.get("type") ?? ""
  const filterBhk = searchParams.get("bhk") ?? ""
  const filterLocation = searchParams.get("location") ?? ""
  const filterBudget = searchParams.get("budget") ?? ""

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Firestore timeout (10s)")), 10000)
        )
        const snap = await Promise.race([getDocs(collection(db, "properties")), timeout])

        const visible = snap.docs
          .map((doc) => ({ id: doc.id, data: doc.data() as Record<string, any> }))
          .filter(({ data }) => isVisibleToUsers(data))
          .sort((a, b) => (b.data.createdAt?.toMillis?.() ?? 0) - (a.data.createdAt?.toMillis?.() ?? 0))

        console.log(`Featured: ${snap.size} docs, ${visible.length} visible`)

        if (cancelled) return
        setRows(visible)
        setLoaded(true)
      } catch (err) {
        console.error("Could not load properties from Firebase", err)
        if (!cancelled) {
          setFallback(properties.slice(0, 3))
          setLoaded(true)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const featured: Property[] = useMemo(() => {
    if (fallback) return fallback

    const filters: Filters = {
      for: filterFor,
      type: filterType,
      bhk: filterBhk,
      location: filterLocation,
      budget: filterBudget,
    }
    const isFiltering = Boolean(filterFor || filterType || filterBhk || filterLocation || filterBudget)

    if (isFiltering) {
      return rows.filter(({ data }) => matchesFilters(data, filters)).map(({ id, data }) => normalize(id, data))
    }

    const mixed = pickMix(rows).map(({ id, data }) => normalize(id, data))
    return mixed.length === 0 && SHOW_STATIC_WHEN_EMPTY ? properties.slice(0, 3) : mixed
  }, [rows, fallback, filterFor, filterType, filterBhk, filterLocation, filterBudget])

  return (
    <section id="properties" className="px-8 py-16 lg:px-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Featured Properties</p>
      <div className="mt-2 flex items-end justify-between">
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
          Handpicked Properties for You
        </h2>
        <Link
          href="/rent"
          className="hidden items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent sm:inline-flex"
        >
          View All Properties
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loaded && featured.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[#F4EFE8] px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            <SearchX className="h-6 w-6 text-accent" />
          </span>
          <h3 className="mt-5 text-lg font-bold text-foreground">No result found</h3>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            No properties match your search. Try changing the filters.
          </p>
          <Link
            href="/#properties"
            scroll={false}
            className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Clear Filters
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <PropertyCard key={p.slug} p={p} />
          ))}
        </div>
      )}
    </section>
  )
}