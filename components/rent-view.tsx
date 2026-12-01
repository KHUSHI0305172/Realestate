"use client"

import { useMemo, useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import {
  MapPin,
  Wallet,
  Building2,
  Sofa,
  Users,
  Search,
  SearchX,
  RotateCcw,
  ChevronDown,
  BedDouble,
  Bath,
  Scaling,
  BadgeCheck,
  ArrowRight,
  Headphones,
  Check,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/*  Dropdown                                                           */
/* ------------------------------------------------------------------ */

type SearchOption = { label: string; value: string }

function Dropdown({
  icon,
  label,
  value,
  onChange,
  options,
}: {
  icon: React.ReactNode
  label: string
  value: string
  onChange: (value: string) => void
  options: SearchOption[]
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const selected = options.find((opt) => opt.value === value) ?? options[0]

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  return (
    <div ref={containerRef} className="relative flex-1">
      {label ? (
        <span className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          {icon}
          {label}
        </span>
      ) : null}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-md border border-border bg-[#F4EFE8] px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:border-accent/60"
      >
        <span className="truncate">{selected.label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30 max-h-64 overflow-auto rounded-md border border-border bg-[#F4EFE8] p-1 text-foreground shadow-lg"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm transition-colors hover:bg-secondary hover:text-foreground ${
                    isSelected ? "text-accent" : "text-foreground"
                  }`}
                >
                  {opt.label}
                  {isSelected ? <Check className="h-4 w-4 text-accent" /> : null}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Options                                                            */
/* ------------------------------------------------------------------ */

const areaNames = [
  "Ambawadi", "Ambli", "Asarwa", "Bapunagar", "Bhat", "Bodakdev", "Bopal", "CG Road",
  "Chandkheda", "Chandlodia", "Changodar", "Chharodi", "Drive-In Road", "Ellisbridge",
  "Ghatlodia", "Ghuma", "Gota", "Gurukul", "Hansol", "Iscon", "Isanpur", "Jagatpur",
  "Jodhpur", "Juhapura", "Kalupur", "Kathwada", "Khokhra", "Koteshwar", "Krishnanagar",
  "Lambha", "Law Garden", "Makarba", "Maninagar", "Memnagar", "Motera", "Naranpura",
  "Naroda", "Nava Vadaj", "Navrangpura", "New Ranip", "New Maninagar", "Nikol",
  "Nirnay Nagar", "Odhav", "Ognaj", "Paldi", "Prahlad Nagar", "Rakhial", "Ranip",
  "Sabarmati", "Sanand", "Saraspur", "Sarkhej", "Satellite", "Science City", "SG Highway",
  "Shahibaug", "Shela", "Shilaj", "Sola", "South Bopal", "Thaltej", "Thakkarbapa Nagar",
  "Tragad", "Usmanpura", "Vadaj", "Vaishno Devi", "Vasna", "Vastral", "Vastrapur",
  "Vatva", "Vejalpur", "Zundal",
]

const locationOptions: SearchOption[] = [
  { label: "Ahmedabad", value: "ahmedabad" },
  ...areaNames.map((name) => ({
    label: name,
    value: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
  })),
]

const budgetOptions: SearchOption[] = [
  { label: "Any Budget", value: "" },
  { label: "Under ₹20,000", value: "20000" },
  { label: "Under ₹30,000", value: "30000" },
  { label: "Under ₹50,000", value: "50000" },
  { label: "₹50,000+", value: "50000+" },
]

const propertyTypeOptions: SearchOption[] = [
  { label: "All Types", value: "" },
  { label: "Flat", value: "flat" },
  { label: "Rowhouse", value: "rowhouse" },
  { label: "PG", value: "pg" },
]

const bhkOptions: SearchOption[] = [
  { label: "Any BHK", value: "" },
  { label: "1 BHK", value: "1" },
  { label: "2 BHK", value: "2" },
  { label: "3 BHK", value: "3" },
  { label: "4 BHK", value: "4" },
  { label: "5 BHK", value: "5" },
  { label: "6 BHK", value: "6" },
]

const furnishingOptions: SearchOption[] = [
  { label: "Any", value: "" },
  { label: "Furnished", value: "furnished" },
  { label: "Semi-Furnished", value: "semi" },
  { label: "Unfurnished", value: "unfurnished" },
]

const tenantOptions: SearchOption[] = [
  { label: "Any", value: "" },
  { label: "Family", value: "family" },
  { label: "Bachelor", value: "bachelor" },
  { label: "Family & Bachelor", value: "both" },
  { label: "Company", value: "company" },
]

const sortDropdownOptions: SearchOption[] = [
  { label: "Latest", value: "latest" },
  { label: "Price Low to High", value: "low" },
  { label: "Price High to Low", value: "high" },
  { label: "Furnished", value: "furnished" },
]

type SortKey = "latest" | "low" | "high" | "furnished"

const sortPills: { key: SortKey; label: string }[] = [
  { key: "latest", label: "Latest" },
  { key: "low", label: "Price Low to High" },
  { key: "high", label: "Price High to Low" },
  { key: "furnished", label: "Furnished" },
]

/* ------------------------------------------------------------------ */
/*  Firebase helpers                                                   */
/* ------------------------------------------------------------------ */

const PLACEHOLDER = "/placeholder.svg"

// Firestore collection(s) that hold the properties. Add or remove names here if needed.
const PROPERTY_COLLECTIONS = ["property", "properties", "Property"]

type Listing = {
  id: string
  slug: string
  image: string
  title: string
  location: string
  locationKey: string
  price: number
  beds: number
  baths: number
  area: number
  propertyType: string
  bhk: string
  furnishing: string
  tenant: string
  createdAt: number
}

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")

function formatPrice(n: number) {
  return `\u20B9${n.toLocaleString("en-IN")}`
}

// ---- "Visible to users" (controlled by the admin panel toggle) ----
// Set this to the exact field name your admin panel saves in Firestore.
const VISIBILITY_FIELD = "visibleToUsers"

// Fallback names, only used if VISIBILITY_FIELD is missing on a document.
const FALLBACK_VISIBILITY_KEYS = [
  "isVisibleToUsers", "visible", "isVisible", "visibleOnWebsite", "showOnWebsite",
  "published", "isPublished", "isPublic", "public",
]

const HIDDEN_STATUSES = ["pending", "rejected", "draft", "hidden", "inactive", "sold"]

// Any boolean-like field whose name looks like a visibility flag (used as a last fallback)
const VISIBILITY_PATTERN = /visib|publish|public|showon|^live$|^islive$/i

function isBooleanLike(v: unknown): boolean {
  if (typeof v === "boolean") return true
  if (typeof v === "string") return ["true", "false", "yes", "no", "on", "off"].includes(v.trim().toLowerCase())
  return false
}

function isTruthy(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value !== 0
  if (typeof value === "string") {
    return ["true", "yes", "1", "on", "visible", "published"].includes(value.trim().toLowerCase())
  }
  return false
}

function isVisibleToUsers(d: Record<string, any>): boolean {
  // Hidden statuses always win
  if (HIDDEN_STATUSES.includes(String(d.status ?? "").trim().toLowerCase())) return false

  // Main toggle from the admin panel decides on its own
  const main = d[VISIBILITY_FIELD]
  if (main !== undefined && main !== null && main !== "") return isTruthy(main)

  // Otherwise use fallback field names. If none exist, the property stays hidden.
  let present = FALLBACK_VISIBILITY_KEYS.filter((k) => d[k] !== undefined && d[k] !== null && d[k] !== "")
  if (present.length === 0) {
    present = Object.keys(d).filter((k) => VISIBILITY_PATTERN.test(k) && isBooleanLike(d[k]))
  }
  if (present.length === 0 && typeof d.status === "boolean") return d.status
  if (present.length === 0) return false
  return present.every((k) => isTruthy(d[k]))
}

// ---- Is this a rental listing? ----
const SALE_WORDS = /\b(sale|sell|selling|buy|resale)\b/i
const RENT_WORDS = /\b(rent|rental|lease)\b/i
const PURPOSE_KEYS = [
  "badge", "listingFor", "listingType", "purpose", "propertyFor", "for", "forType",
  "availableFor", "offerType", "transactionType", "dealType", "category", "mode", "type", "status",
]

function isRentDoc(d: Record<string, any>): boolean {
  for (const k of PURPOSE_KEYS) {
    const v = d[k]
    if (typeof v !== "string") continue
    if (RENT_WORDS.test(v)) return true
    if (SALE_WORDS.test(v)) return false
  }
  for (const [k, v] of Object.entries(d)) {
    if (PURPOSE_KEYS.includes(k) || typeof v !== "string" || v.length > 30) continue
    if (RENT_WORDS.test(v)) return true
    if (SALE_WORDS.test(v)) return false
  }
  return false
}

function pick(d: Record<string, any>, keys: string[]): unknown {
  for (const k of keys) {
    if (d[k] !== undefined && d[k] !== null && d[k] !== "") return d[k]
  }
  return undefined
}

function toNumber(value: unknown): number {
  if (typeof value === "number") return value
  const s = String(value ?? "").toLowerCase()
  const n = parseFloat(s.replace(/,/g, "").replace(/[^\d.]/g, ""))
  if (!isFinite(n)) return 0
  if (/\bcr|crore/.test(s)) return n * 10000000
  if (/\blakh|\blac|\bl\b/.test(s)) return n * 100000
  return n
}

function normalizeFurnishing(v: unknown): string {
  if (v === true) return "furnished"
  const s = String(v ?? "").toLowerCase()
  if (s.includes("semi")) return "semi"
  if (s.includes("unfurn") || s === "false" || s === "no") return "unfurnished"
  if (s.includes("furnish") || s === "true" || s === "yes") return "furnished"
  return ""
}

// ---- Tenant matching (Family / Bachelor / Family & Bachelor / Company) ----
// `tenant` is the lowercase text saved on the listing, e.g. "family", "bachelor",
// "family & bachelor", "family, bachelor", "any".
function matchesTenant(tenant: string, selected: string): boolean {
  if (!selected) return true
  if (!tenant) return true // listing has no preference saved -> keep it visible

  const openToAll = /\b(any|all|both|everyone)\b/.test(tenant)
  const hasFamily = tenant.includes("family")
  const hasBachelor = tenant.includes("bachelor")
  const hasCompany = tenant.includes("company")

  switch (selected) {
    case "family":
      return openToAll || hasFamily
    case "bachelor":
      return openToAll || hasBachelor
    case "both":
      return openToAll || (hasFamily && hasBachelor)
    case "company":
      return openToAll || hasCompany
    default:
      return tenant === selected
  }
}

/* ---------- Image finder: finds an image whatever the field name is ---------- */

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

function findImage(d: Record<string, any>): string {
  const known: unknown[] = [
    d.image, d.images?.[0], d.photoUrls?.[0], d.imageUrl, d.imageUrls?.[0],
    d.photos?.[0], d.gallery?.[0], d.coverImage, d.thumbnail, d.img,
  ]
  let url = ""
  for (const c of known) {
    url = toUrl(c)
    if (url) break
  }
  if (!url) url = deepFindImage(d)
  if (!url) return PLACEHOLDER
  // Relative paths like "rent-1.png" need a leading "/"
  if (!/^https?:\/\//i.test(url) && !url.startsWith("/")) url = `/${url}`
  return url
}

function normalizeListing(id: string, d: Record<string, any>): Listing {
  const loc = String(d.location || d.locality || "")
  const titleText = String(d.title ?? "")

  // ---- Category: Flat / Rowhouse / PG (Office & Shop kept for old data) ----
  const typeText = `${String(pick(d, ["propertyType", "propertyCategory", "category", "type"]) ?? "")} ${titleText}`
  const category = /row\s*-?\s*house/i.test(typeText)
    ? "rowhouse"
    : /\bpg\b|paying guest/i.test(typeText)
      ? "pg"
      : /\boffice\b/i.test(typeText)
        ? "office"
        : /\bshop\b/i.test(typeText)
          ? "shop"
          : "flat"

  // ---- BHK: from "bhk" field first, then from text like "3 BHK" ----
  const bhkFromField = String(pick(d, ["bhk"]) ?? "").match(/\d/)?.[0]
  const bhkFromText = `${String(pick(d, ["propertyType", "type", "bhk"]) ?? "")} ${titleText}`.match(/(\d)\s*bhk/i)?.[1]
  const bhkValue = bhkFromField ?? bhkFromText ?? ""

  // tenant can be a string or an array like ["Family", "Bachelor"]
  const rawTenant = d.tenant ?? d.tenantPreference ?? ""
  const tenantText = (Array.isArray(rawTenant) ? rawTenant.join(" & ") : String(rawTenant)).toLowerCase()

  return {
    id,
    slug: d.slug || id,
    image: findImage(d),
    title: titleText || "Property",
    location: loc,
    locationKey: slugify(loc),
    price: toNumber(d.price ?? d.budget),
    beds: toNumber(pick(d, ["beds", "bedrooms", "bedroom", "bed", "bhk"])) || Number(bhkValue) || 0,
    baths: toNumber(pick(d, ["baths", "bathrooms", "bathroom", "bath"])),
    area: toNumber(
      pick(d, ["area", "areaSqft", "areaSqFt", "sqft", "sqFt", "squareFeet", "squareFt", "sqfeet", "builtUpArea", "carpetArea"])
    ),
    propertyType: category,
    bhk: bhkValue,
    furnishing: normalizeFurnishing(pick(d, ["furnishing", "furnished", "furnishingStatus", "furnishType"])),
    tenant: tenantText,
    createdAt: d.createdAt?.toMillis?.() ?? 0,
  }
}

/* ------------------------------------------------------------------ */
/*  Image with fallback                                                */
/* ------------------------------------------------------------------ */

const OPTIMIZABLE_HOSTS = ["res.cloudinary.com", "firebasestorage.googleapis.com"]

function canOptimize(url: string) {
  if (url.startsWith("/")) return true
  try {
    return OPTIMIZABLE_HOSTS.includes(new URL(url).hostname)
  } catch {
    return false
  }
}

function PropertyImage({ src, alt }: { src: string; alt: string }) {
  const [url, setUrl] = useState(src)
  useEffect(() => setUrl(src), [src])
  return (
    <Image
      src={url}
      alt={alt}
      width={440}
      height={300}
      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
      quality={72}
      loading="lazy"
      unoptimized={!canOptimize(url)}
      onError={() => setUrl(PLACEHOLDER)}
      className="h-52 w-full object-cover"
    />
  )
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const defaultFilters = {
  location: "ahmedabad",
  budget: "",
  propertyType: "",
  bhk: "",
  furnishing: "",
  tenant: "",
}

export function RentView() {
  const router = useRouter()

  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [sort, setSort] = useState<SortKey>("latest")
  const [location, setLocation] = useState(defaultFilters.location)
  const [budget, setBudget] = useState(defaultFilters.budget)
  const [propertyType, setPropertyType] = useState(defaultFilters.propertyType)
  const [bhk, setBhk] = useState(defaultFilters.bhk)
  const [furnishing, setFurnishing] = useState(defaultFilters.furnishing)
  const [tenant, setTenant] = useState(defaultFilters.tenant)
  const [applied, setApplied] = useState(defaultFilters)
  const [page, setPage] = useState(1)
  const cardsPerPage = 6

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const snaps = await Promise.all(
          PROPERTY_COLLECTIONS.map((name) => getDocs(collection(db, name)).catch(() => null))
        )
        if (snaps.every((snap) => snap === null)) throw new Error("Could not read any property collection")
        const all = snaps.flatMap((snap) =>
          snap ? snap.docs.map((doc) => ({ id: doc.id, d: doc.data() as Record<string, any> })) : []
        )
        const rows = all
          .filter(({ d }) => isVisibleToUsers(d) && isRentDoc(d))
          .map(({ id, d }) => normalizeListing(id, d))

        if (!cancelled) setListings(rows)
      } catch (e: any) {
        console.error("Failed to load properties", e)
        if (!cancelled) setError(`Unable to load properties: ${e?.message ?? "unknown error"}`)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(() => {
    const list = listings.filter((r) => {
      if (applied.location && applied.location !== "ahmedabad" && !r.locationKey.includes(applied.location)) return false
      if (applied.budget) {
        if (applied.budget.endsWith("+")) {
          if (r.price < Number(applied.budget.replace("+", ""))) return false
        } else if (r.price > Number(applied.budget)) {
          return false
        }
      }
      if (applied.propertyType && r.propertyType !== applied.propertyType) return false
      if (applied.bhk && r.bhk !== applied.bhk) return false
      if (applied.furnishing && r.furnishing !== applied.furnishing) return false
      if (!matchesTenant(r.tenant, applied.tenant)) return false
      return true
    })
    switch (sort) {
      case "low":
        return [...list].sort((a, b) => a.price - b.price)
      case "high":
        return [...list].sort((a, b) => b.price - a.price)
      case "furnished":
        return list.filter((r) => r.furnishing === "furnished")
      default:
        return [...list].sort((a, b) => b.createdAt - a.createdAt)
    }
  }, [listings, applied, sort])

  const pageCount = Math.max(1, Math.ceil(visible.length / cardsPerPage))
  const paginated = visible.slice((page - 1) * cardsPerPage, page * cardsPerPage)

  useEffect(() => {
    setPage(1)
  }, [applied, sort])

  function applyFilters() {
    setApplied({ location, budget, propertyType, bhk, furnishing, tenant })
  }

  function clearFilters() {
    setLocation(defaultFilters.location)
    setBudget(defaultFilters.budget)
    setPropertyType(defaultFilters.propertyType)
    setBhk(defaultFilters.bhk)
    setFurnishing(defaultFilters.furnishing)
    setTenant(defaultFilters.tenant)
    setApplied(defaultFilters)
    setSort("latest")
  }

  return (
    <main className="min-h-screen bg-[#F4EFE8]">
      {/* Hero */}
      <section className="w-full overflow-hidden rounded-2xl bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-6 sm:gap-8 sm:px-8 sm:py-10 lg:px-12 lg:py-16">
          {/* FIX: removed lg:-translate-x-20 (it pushed the text outside the left edge) */}
          <div className="max-w-2xl flex-1 2xl:-translate-x-12">
            <span className="inline-block rounded-full bg-accent px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
              Rent
            </span>
            <h1 className="mt-6 text-balance font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Properties for Rent in Ahmedabad
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed sm:mt-6 sm:text-lg text-primary-foreground/85">
              Quality homes across Ahmedabad.
              <br />
              Verified listings. Transparent process.
            </p>
          </div>
          <div className="flex w-[34%] shrink-0 items-center justify-center sm:w-[38%] md:flex-1 md:items-center md:justify-center">
            {/* FIX: smaller scale on lg, big translate/scale only from xl */}
            <img
              src="/nimbark-logo-mark.png"
              alt="Nimbark Realty logo"
              className="h-28 w-full max-w-full scale-[1.5] object-contain sm:h-40 sm:scale-100 lg:mb-8 lg:h-80 lg:max-w-lg lg:scale-[1.2] xl:translate-x-16 xl:scale-[1.4]"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10">
        {/* Filter bar */}
        <section className="mt-6 rounded-2xl border border-border bg-[#F4EFE8] p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
            <Dropdown icon={<MapPin className="h-4 w-4" />} label="Location" value={location} onChange={setLocation} options={locationOptions} />
            <Dropdown icon={<Wallet className="h-4 w-4" />} label="Budget (Monthly)" value={budget} onChange={setBudget} options={budgetOptions} />
            <Dropdown icon={<Building2 className="h-4 w-4" />} label="Property Type" value={propertyType} onChange={setPropertyType} options={propertyTypeOptions} />
            <Dropdown icon={<BedDouble className="h-4 w-4" />} label="BHK" value={bhk} onChange={setBhk} options={bhkOptions} />
            <Dropdown icon={<Sofa className="h-4 w-4" />} label="Furnishing" value={furnishing} onChange={setFurnishing} options={furnishingOptions} />
            <Dropdown icon={<Users className="h-4 w-4" />} label="Tenant Preference" value={tenant} onChange={setTenant} options={tenantOptions} />
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={applyFilters}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Search className="h-4 w-4" />
                Apply Filters
              </button>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <RotateCcw className="h-4 w-4" />
                Clear Filters
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="shrink-0 text-sm text-muted-foreground">Sort by:</span>
              <div className="w-44">
                <Dropdown
                  icon={<ArrowUpDown className="h-4 w-4" />}
                  label=""
                  value={sort}
                  onChange={(v) => setSort(v as SortKey)}
                  options={sortDropdownOptions}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Results header (dynamic count) */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Building2 className="h-4 w-4 text-accent" />
            {loading ? "Loading..." : `${visible.length} ${visible.length === 1 ? "Property" : "Properties"} Found`}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            {sortPills.map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setSort(pill.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  sort === pill.key
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        {loading ? (
          <section className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-xl border border-border bg-secondary/40" />
            ))}
          </section>
        ) : error ? (
          <p className="mt-10 text-center text-sm text-muted-foreground">{error}</p>
        ) : visible.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[#F4EFE8] px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
              <SearchX className="h-6 w-6 text-accent" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-foreground">No result found</h3>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              No properties match your search. Try changing the filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <section className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginated.map((r) => (
              <article
                key={r.id}
                className="cursor-pointer overflow-hidden rounded-xl border border-border bg-[#F4EFE8]"
                role="link"
                tabIndex={0}
                onClick={() => router.push(`/property/${r.slug}`)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    router.push(`/property/${r.slug}`)
                  }
                }}
              >
                <div className="relative">
                  <PropertyImage src={r.image} alt={`${r.title} in ${r.location}`} />
                  <span className="absolute left-3 top-3 rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    FOR RENT
                  </span>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-cream px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                    <BadgeCheck className="h-3.5 w-3.5 text-accent" />
                    VERIFIED
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-foreground">{r.title}</h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {r.location}
                  </p>
                  <p className="mt-3 text-lg font-bold text-accent">
                    {r.price ? (
                      <>
                        {formatPrice(r.price)}
                        <span className="text-sm font-medium text-accent"> / month</span>
                      </>
                    ) : (
                      "Price on request"
                    )}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center justify-center gap-1.5 rounded-md px-2 py-2">
                      <BedDouble className="h-4 w-4" />
                      {r.beds || "—"} Beds
                    </span>
                    <span className="flex items-center justify-center gap-1.5 rounded-md px-2 py-2">
                      <Bath className="h-4 w-4" />
                      {r.baths || "—"} Baths
                    </span>
                    <span className="flex items-center justify-center gap-1.5 rounded-md px-2 py-2">
                      <Scaling className="h-4 w-4" />
                      {r.area || "—"} sq.ft.
                    </span>
                  </div>
                  <Link
                    href={`/property/${r.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/10"
                  >
                    View Details
                    <ArrowRight className="h-4 w-4 text-accent" />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}

        {pageCount > 1 && (
          <nav className="mt-5 flex items-center justify-center gap-1.5" aria-label="Property pagination">
            <button
              type="button"
              onClick={() => setPage((c) => Math.max(1, c - 1))}
              disabled={page === 1}
              className="inline-flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <span className="px-2 text-xs font-medium text-muted-foreground">
              {page} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage((c) => Math.min(pageCount, c + 1))}
              disabled={page === pageCount}
              className="inline-flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </nav>
        )}

        {/* Expert CTA */}
        <section className="mt-10 rounded-2xl bg-cream px-4 py-6 sm:px-8 sm:py-10">
          <div className="flex flex-col items-stretch gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-start gap-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent">
                <Headphones className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Looking for a Specific Property?</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Our experts will help you find the perfect rental home that fits your needs and budget.
                </p>
              </div>
            </div>
            <Link
              href="tel:+919773426970"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 sm:w-auto text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Talk to Our Expert
              <ArrowRight className="h-4 w-4 text-accent" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}