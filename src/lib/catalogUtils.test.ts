import { describe, it, expect } from 'vitest'
import { groupItemsByArea } from './catalogUtils'
import type { StoreArea, GroceryItem } from '../types'

const areas: StoreArea[] = [
  { id: 'produce', name: 'Produce', sortOrder: 1 },
  { id: 'dairy', name: 'Dairy', sortOrder: 3 },
  { id: 'dry-goods', name: 'Dry Goods', sortOrder: 2 },
]

const items: GroceryItem[] = [
  { id: '1', name: 'milk', categoryId: 'dairy', isStaple: true },
  { id: '2', name: 'apples', categoryId: 'produce', isStaple: false },
  { id: '3', name: 'pasta', categoryId: 'dry-goods', isStaple: false },
  { id: '4', name: 'eggs', categoryId: 'dairy', isStaple: true },
]

describe('groupItemsByArea', () => {
  it('groups items into their correct areas', () => {
    const sections = groupItemsByArea(items, areas)
    const areaIds = sections.map((s) => s.area.id)
    expect(areaIds).toContain('produce')
    expect(areaIds).toContain('dairy')
    expect(areaIds).toContain('dry-goods')
  })

  it('orders sections by sortOrder ascending', () => {
    const sections = groupItemsByArea(items, areas)
    const orders = sections.map((s) => s.area.sortOrder)
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
  })

  it('places each item in the correct section', () => {
    const sections = groupItemsByArea(items, areas)
    const dairy = sections.find((s) => s.area.id === 'dairy')!
    expect(dairy.items.map((i) => i.id)).toContain('1')
    expect(dairy.items.map((i) => i.id)).toContain('4')
  })

  it('omits areas that have no matching items', () => {
    const subset = items.filter((i) => i.categoryId !== 'dry-goods')
    const sections = groupItemsByArea(subset, areas)
    expect(sections.find((s) => s.area.id === 'dry-goods')).toBeUndefined()
  })
})
