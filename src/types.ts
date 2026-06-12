export interface StoreArea {
  id: string
  name: string
  sortOrder: number
}

export interface GroceryItem {
  id: string
  name: string
  categoryId: string
  isStaple: boolean
}
