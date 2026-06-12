import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import type { StoreArea, GroceryItem } from '../types'

export async function fetchStoreAreas(): Promise<StoreArea[]> {
  const snap = await getDocs(collection(db, 'storeAreas'))
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as StoreArea)
}

export async function fetchGroceryItems(): Promise<GroceryItem[]> {
  const snap = await getDocs(collection(db, 'groceryItems'))
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as GroceryItem)
}
