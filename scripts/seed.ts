// Emulator:    npm run seed
// Production:  GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json npm run seed:prod

import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const prod = process.env.USE_EMULATOR === 'false'

if (!prod) {
  process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080'
  initializeApp({ projectId: 'cart-8092e' })
} else {
  initializeApp({ credential: applicationDefault(), projectId: 'cart-8092e' })
}

const db = getFirestore()

const areas = [
  { id: 'produce',       name: 'Produce',              sortOrder: 1 },
  { id: 'breakfast',     name: 'Breakfast & Cereal',   sortOrder: 2 },
  { id: 'dry-goods',     name: 'Dry Goods & Canned',   sortOrder: 3 },
  { id: 'meat',          name: 'Meat',                 sortOrder: 4 },
  { id: 'condiments',    name: 'Condiments & Spices',  sortOrder: 5 },
  { id: 'bread',         name: 'Bread & Spreads',      sortOrder: 6 },
  { id: 'personal-care', name: 'Personal Care',        sortOrder: 7 },
  { id: 'dairy',         name: 'Dairy & Frozen',       sortOrder: 8 },
]

// Old zone → new area. A few zone-5 items are not meat and get explicit overrides below.
function zoneToAreaId(zone: number): string {
  if (zone <= 0)              return 'produce'
  if (zone === 2)             return 'breakfast'
  if (zone === 3 || zone === 4 || zone === 7) return 'dry-goods'
  if (zone === 5)             return 'meat'
  if (zone === 6)             return 'condiments'
  if (zone === 11)            return 'personal-care'
  if (zone === 12)            return 'bread'
  if (zone === 15 || zone === 17) return 'dairy'
  return 'dry-goods'
}

// Overrides for zone-5 items that aren't meat
const areaOverrides: Record<number, string> = {
  18: 'dry-goods',   // pasta
  32: 'condiments',  // soy sauce
  64: 'dry-goods',   // 4 oz can green chilies
}

const items: { id: number; name: string; zone: number; isStaple?: boolean }[] = [
  { id: 1,  name: 'avocado',                zone: -10, isStaple: true },
  { id: 4,  name: 'broccoli',               zone: 0,   isStaple: true },
  { id: 7,  name: 'coffee',                 zone: 2 },
  { id: 9,  name: 'cinnamon',               zone: 6 },
  { id: 10, name: 'pepcid',                 zone: 11 },
  { id: 13, name: 'coffee filters',         zone: 2 },
  { id: 16, name: 'granola',                zone: 4 },
  { id: 17, name: 'oats',                   zone: 4 },
  { id: 18, name: 'pasta',                  zone: 5 },
  { id: 19, name: 'claritin',               zone: 11 },
  { id: 20, name: 'tofu',                   zone: 0 },
  { id: 21, name: 'banana',                 zone: -9,  isStaple: true },
  { id: 25, name: 'milk',                   zone: 17,  isStaple: true },
  { id: 27, name: 'frozen ravioli',         zone: 15,  isStaple: true },
  { id: 28, name: 'bread',                  zone: 12 },
  { id: 29, name: 'peanut butter',          zone: 12 },
  { id: 30, name: 'jelly',                  zone: 12 },
  { id: 31, name: 'beans',                  zone: 4,   isStaple: true },
  { id: 32, name: 'soy sauce',              zone: 5 },
  { id: 33, name: 'olive oil',              zone: 6 },
  { id: 34, name: 'canned tomatoes',        zone: 4 },
  { id: 35, name: 'red sauce',              zone: 4 },
  { id: 36, name: 'sausage',               zone: 5 },
  { id: 37, name: 'chicken',               zone: 5,   isStaple: true },
  { id: 38, name: 'sunday dinner',         zone: 5,   isStaple: true },
  { id: 39, name: 'garlic',               zone: 0 },
  { id: 40, name: 'onion',                zone: 0 },
  { id: 45, name: 'spinach',              zone: 0,   isStaple: true },
  { id: 46, name: 'celery',              zone: 0 },
  { id: 47, name: 'carrots',             zone: 0 },
  { id: 48, name: 'ginger',              zone: 0 },
  { id: 51, name: 'ground beef/turkey',  zone: 5 },
  { id: 52, name: 'whole chicken',       zone: 5 },
  { id: 53, name: 'deodorant',           zone: 11 },
  { id: 54, name: 'bell pepper',         zone: -4 },
  { id: 56, name: 'sauerkraut',          zone: 5 },
  { id: 57, name: 'vinegar',             zone: 6 },
  { id: 58, name: 'toothpaste',          zone: 11 },
  { id: 59, name: 'yogurt',              zone: 15 },
  { id: 60, name: 'kosher salt',         zone: 6 },
  { id: 61, name: '3 cans white beans',  zone: 4 },
  { id: 62, name: 'enchilada sauce',     zone: 4 },
  { id: 63, name: 'canned corn',         zone: 4 },
  { id: 64, name: '4 oz can green chilies', zone: 5 },
  { id: 65, name: 'chicken stock',       zone: 6 },
  { id: 66, name: 'fresh herb bundle',   zone: -7 },
  { id: 67, name: 'potatoes',            zone: 0 },
  { id: 68, name: 'pork loin',           zone: 5 },
  { id: 71, name: 'paper towels',        zone: 12 },
  { id: 75, name: 'cabbage',             zone: 0 },
  { id: 77, name: 'paprika',             zone: 6 },
  { id: 78, name: 'chili powder',        zone: 6 },
  { id: 82, name: 'berries',             zone: -10 },
  { id: 83, name: 'soap',               zone: 11 },
  { id: 84, name: 'walnuts',             zone: 0 },
  { id: 86, name: 'oranges',             zone: -8,  isStaple: true },
  { id: 87, name: 'eggs',               zone: 17,  isStaple: true },
  { id: 88, name: 'lentils',             zone: 4 },
  { id: 90, name: 'apples',             zone: -8 },
  { id: 91, name: 'green beans',        zone: -10 },
  { id: 92, name: 'cereal',             zone: 2 },
  { id: 93, name: 'grapes',             zone: -10 },
  { id: 94, name: 'tommy soup',         zone: 7 },
  { id: 95, name: 'barley',             zone: 3 },
]

async function seed() {
  console.log('Seeding store areas...')
  for (const area of areas) {
    const { id, ...data } = area
    await db.collection('storeAreas').doc(id).set(data)
    console.log(`  ✓ ${data.name}`)
  }

  console.log('\nSeeding grocery items...')
  for (const item of items) {
    const categoryId = areaOverrides[item.id] ?? zoneToAreaId(item.zone)
    await db.collection('groceryItems').doc(String(item.id)).set({
      name: item.name,
      categoryId,
      isStaple: item.isStaple ?? false,
    })
    console.log(`  ✓ ${item.name} → ${categoryId}`)
  }

  console.log(`\nDone. ${areas.length} areas, ${items.length} items.`)
}

seed().catch(console.error)
