export type SearchOption = { label: string; value: string }

export const lookingForOptions: SearchOption[] = [
  { label: "Rent", value: "rent" },
  { label: "Buy", value: "buy" },
]

export const propertyTypeOptions: SearchOption[] = [
  { label: "All Types", value: "" },
  { label: "Flat", value: "flat" },
  { label: "Rowhouse", value: "rowhouse" },
  { label: "PG", value: "pg" },
 
]

export const bhkOptions: SearchOption[] = [
  { label: "Any BHK", value: "" },
   { label: "1 RK", value: "1rk" },
  { label: "1 BHK", value: "1bhk" },
  { label: "2 BHK", value: "2bhk" },
  { label: "3 BHK", value: "3bhk" },
  { label: "4 BHK", value: "4bhk" },
]

// "South Bopal" -> "south-bopal" (same slug style as before)
const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

const ahmedabadAreas = [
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

export const locationOptions: SearchOption[] = [
  { label: "All Locations", value: "" },
  ...ahmedabadAreas.map((name) => ({ label: name, value: slugify(name) })),
]

// "Under" options: value = max price.  "+" options: value = "<min>+"
export const rentBudgetOptions: SearchOption[] = [
  { label: "Any Budget", value: "" },
  { label: "Under ₹15,000", value: "15000" },
  { label: "Under ₹25,000", value: "25000" },
  { label: "Under ₹35,000", value: "35000" },
  { label: "Under ₹50,000", value: "50000" },
  { label: "₹50,000+", value: "50000+" },
]

export const buyBudgetOptions: SearchOption[] = [
  { label: "Any Budget", value: "" },
  { label: "Under ₹50 Lac", value: "5000000" },
  { label: "Under ₹75 Lac", value: "7500000" },
  { label: "Under ₹1 Cr", value: "10000000" },
  { label: "Under ₹1.5 Cr", value: "15000000" },
  { label: "Under ₹2 Cr", value: "20000000" },
  { label: "₹2 Cr+", value: "20000000+" },
]