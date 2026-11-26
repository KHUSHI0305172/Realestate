import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { PROPERTY_COLLECTIONS, isVisibleToUsers, str, type Doc } from "@/lib/property-helpers"

export async function fetchPropertyBySlug(slug: string): Promise<{ id: string; d: Doc } | null> {
  for (const name of PROPERTY_COLLECTIONS) {
    const snap = await getDocs(query(collection(db, name), where("slug", "==", slug), limit(1)))
    if (!snap.empty) return { id: snap.docs[0].id, d: snap.docs[0].data() as Doc }
    const byId = await getDoc(doc(db, name, slug))
    if (byId.exists()) return { id: byId.id, d: byId.data() as Doc }
  }
  return null
}

// sitemap.ts mate
export async function fetchVisiblePropertySlugs(): Promise<string[]> {
  const snaps = await Promise.all(PROPERTY_COLLECTIONS.map((name) => getDocs(collection(db, name))))
  return snaps
    .flatMap((snap) => snap.docs.map((x) => ({ id: x.id, d: x.data() as Doc })))
    .filter(({ d }) => isVisibleToUsers(d))
    .map(({ id, d }) => str(d.slug) || id)
}