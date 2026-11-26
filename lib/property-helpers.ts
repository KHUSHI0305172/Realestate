export type Doc = Record<string, any>

export const PROPERTY_COLLECTIONS = ["properties"]

// Admin panel "Visible to users" toggle (saved as a boolean in Firestore)
const VISIBILITY_FIELD = "status"
const FALLBACK_VISIBILITY_KEYS = [
  "isVisibleToUsers", "visible", "isVisible", "visibleOnWebsite", "showOnWebsite",
  "published", "isPublished", "isPublic", "public",
]
const HIDDEN_STATUSES = ["pending", "rejected", "draft", "hidden", "inactive", "sold"]

export function isTruthy(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value !== 0
  if (typeof value === "string") {
    return ["true", "yes", "1", "on", "visible", "published"].includes(value.trim().toLowerCase())
  }
  return false
}

export function isVisibleToUsers(d: Doc): boolean {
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

export function listingKind(d: Doc): "rent" | "sale" {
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

export function pick(d: Doc, keys: string[]): unknown {
  for (const k of keys) {
    if (d[k] !== undefined && d[k] !== null && d[k] !== "") return d[k]
  }
  return undefined
}

export function toNumber(value: unknown): number {
  if (typeof value === "number") return isFinite(value) ? value : 0
  const s = String(value ?? "").toLowerCase()
  const n = parseFloat(s.replace(/,/g, "").replace(/[^\d.]/g, ""))
  if (!isFinite(n)) return 0
  if (/\bcr|crore/.test(s)) return n * 10000000
  if (/\blakh|\blac|\bl\b/.test(s)) return n * 100000
  return n
}

export function pretty(v: unknown): string {
  const s = String(v ?? "").trim()
  if (!s) return ""
  return s
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ")
}

export function str(v: unknown): string {
  if (v === undefined || v === null || v === "") return ""
  if (typeof v === "boolean") return v ? "Yes" : "No"
  if (typeof v === "number") return v ? String(v) : ""
  return String(v).trim()
}

export function inr(n: number) {
  return `\u20B9${n.toLocaleString("en-IN")}`
}

export function uniq(list: string[]) {
  return Array.from(new Set(list.filter(Boolean)))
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

export function toUrl(v: unknown): string {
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

export function getImages(d: Doc): string[] {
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

/* ---------- Server -> Client serialization ---------- */
// Firestore Timestamps client component ma pass nathi thata, eTle ISO string banavi didhi.
export function serialize(v: any): any {
  if (v === null || v === undefined) return v
  if (typeof v?.toDate === "function") return v.toDate().toISOString()
  if (Array.isArray(v)) return v.map(serialize)
  if (typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, serialize(x)]))
  }
  return v
}