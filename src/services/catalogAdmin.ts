import { collection, doc, addDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase'
import type { StoreArea, GroceryItem } from '../types'

export async function addGroceryItem(name: string, categoryId: string): Promise<string> {
  const ref = await addDoc(collection(db, 'groceryItems'), { name, categoryId, isStaple: false })
  return ref.id
}

export async function updateGroceryItem(
  id: string,
  data: Partial<Pick<GroceryItem, 'name' | 'categoryId' | 'isStaple'>>
) {
  await updateDoc(doc(db, 'groceryItems', id), data)
}

export async function deleteGroceryItem(id: string) {
  await deleteDoc(doc(db, 'groceryItems', id))
}

export async function addStoreArea(name: string, sortOrder: number): Promise<string> {
  const ref = await addDoc(collection(db, 'storeAreas'), { name, sortOrder })
  return ref.id
}

export async function updateStoreArea(id: string, data: Partial<Pick<StoreArea, 'name' | 'sortOrder'>>) {
  await updateDoc(doc(db, 'storeAreas', id), data)
}

export async function deleteStoreArea(id: string) {
  await deleteDoc(doc(db, 'storeAreas', id))
}

export async function reorderStoreAreas(areas: StoreArea[]) {
  const batch = writeBatch(db)
  areas.forEach((area, index) => {
    batch.update(doc(db, 'storeAreas', area.id), { sortOrder: index + 1 })
  })
  await batch.commit()
}
