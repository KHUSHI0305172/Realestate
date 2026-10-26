import { addDoc, collection, doc, serverTimestamp, writeBatch } from "firebase/firestore"
// ⬇️ Use the SAME import your old contact-service.ts used to get `db`
import { db } from "@/lib/firebase"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const MAX_FILES = 5
const ALLOWED_TYPES = ["image/jpeg", "image/png"]

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

export type PropertyListingInput = {
  owner: string
  phone: string
  type: string
  locality: string
  budget: string
  for: string
  description: string
}

const TYPE_LABELS: Record<string, string> = {
  "1bhk": "1 BHK",
  "2bhk": "2 BHK",
  "3bhk": "3 BHK",
  "4bhk": "4 BHK",
  office: "Office",
  shop: "Shop",
  pg: "PG",
}

// Upload one photo to Cloudinary (unsigned upload) and return its https URL
async function uploadPhoto(file: File): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error("Cloudinary env variables are missing (cloud name / upload preset)")
  }

  const body = new FormData()
  body.append("file", file)
  body.append("upload_preset", UPLOAD_PRESET)
  body.append("folder", "property-photos")

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body,
  })

  if (!res.ok) {
    const msg = await res.text().catch(() => "")
    throw new Error(`Cloudinary upload failed (${res.status}): ${msg}`)
  }

  const json = await res.json()
  return json.secure_url as string
}

export async function addPropertyListing(data: PropertyListingInput, photos: File[]) {
  const validPhotos = photos
    .filter((f) => ALLOWED_TYPES.includes(f.type) && f.size <= MAX_FILE_SIZE)
    .slice(0, MAX_FILES)

  // 1) upload photos to Cloudinary
  const photoUrls = await Promise.all(validPhotos.map(uploadPhoto))

  const ownerName = data.owner.trim()
  const phone = data.phone.trim()
  const locality = data.locality.trim()
  const typeLabel = TYPE_LABELS[data.type] ?? data.type
  const forLabel = data.for === "sale" ? "Sale" : data.for === "rent" ? "Rent" : ""
  const title = [typeLabel, forLabel && `for ${forLabel}`, locality && `in ${locality}`]
    .filter(Boolean)
    .join(" ")

  // 2) write BOTH documents together (all or nothing)
  const listingRef = doc(collection(db, "propertyListings"))
  const propertyRef = doc(collection(db, "properties"))
  const batch = writeBatch(db)

  // inbox record (kept as before; field names match the Firestore rules)
  batch.set(listingRef, {
    ownerName,
    phone,
    propertyType: data.type,
    locality,
    budget: data.budget.trim(),
    listingFor: data.for,
    description: data.description.trim(),
    photoUrls,
    propertyId: propertyRef.id,
    status: "new",
    createdAt: serverTimestamp(),
  })

  // the property itself, in the `properties` collection
  // ⚠️ Rename these fields if your admin/site uses different names (title, price, images ...)
  batch.set(propertyRef, {
    title,
    type: data.type,
    listingFor: data.for, // "rent" | "sale"
    locality,
    price: data.budget.trim(),
    description: data.description.trim(),
    images: photoUrls,
    image: photoUrls[0] ?? "",
    ownerName,
    ownerPhone: phone,
    status: "pending", // admin changes this to your "published/active" value to approve
    source: "website-form",
    listingId: listingRef.id,
    createdAt: serverTimestamp(),
  })

  await batch.commit()
  return propertyRef.id
}

// ---- Enquiry form (Contact page) ----
export async function addEnquiry(data: {
  name: string
  phone: string
  message: string
  email?: string
  interest?: string
  subject?: string
  consent?: boolean
}) {
  const docRef = await addDoc(collection(db, "enquiries"), {
    name: data.name.trim(),
    phone: data.phone.trim(),
    message: data.message.trim(),
    email: data.email?.trim() ?? "",
    interest: data.interest ?? "",
    subject: data.subject?.trim() ?? "",
    consent: data.consent ?? false,
    status: "new",
    createdAt: serverTimestamp(),
  })
  return docRef.id
}