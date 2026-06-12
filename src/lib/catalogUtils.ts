import type { StoreArea, GroceryItem } from '../types'

export interface AreaSection {
  area: StoreArea
  items: GroceryItem[]
}

export function groupItemsByArea(items: GroceryItem[], areas: StoreArea[]): AreaSection[] {
  return [...areas]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((area) => ({
      area,
      items: items.filter((i) => i.categoryId === area.id),
    }))
    .filter((s) => s.items.length > 0)
}
