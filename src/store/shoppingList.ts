import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ShoppingListState {
  selectedIds: string[]
  oneTimeItems: string[]
  addItem: (id: string) => void
  removeItem: (id: string) => void
  toggleItem: (id: string) => void
  addOneTimeItem: (name: string) => void
  removeOneTimeItem: (name: string) => void
  importList: (ids: string[], oneTime: string[]) => void
  clearList: () => void
}

export const useShoppingList = create<ShoppingListState>()(
  persist(
    (set, get) => ({
      selectedIds: [],
      oneTimeItems: [],

      addItem: (id) =>
        set((s) => ({ selectedIds: [...s.selectedIds, id] })),

      removeItem: (id) =>
        set((s) => ({ selectedIds: s.selectedIds.filter((i) => i !== id) })),

      toggleItem: (id) => {
        const { selectedIds, addItem, removeItem } = get()
        selectedIds.includes(id) ? removeItem(id) : addItem(id)
      },

      addOneTimeItem: (name) => {
        const trimmed = name.trim()
        if (!trimmed) return
        set((s) => ({ oneTimeItems: [...s.oneTimeItems, trimmed] }))
      },

      removeOneTimeItem: (name) =>
        set((s) => ({ oneTimeItems: s.oneTimeItems.filter((i) => i !== name) })),

      importList: (ids, oneTime) =>
        set((s) => ({
          selectedIds: [...new Set([...s.selectedIds, ...ids])],
          oneTimeItems: [
            ...s.oneTimeItems,
            ...oneTime.filter((n) => !s.oneTimeItems.includes(n)),
          ],
        })),

      clearList: () => set({ selectedIds: [], oneTimeItems: [] }),
    }),
    { name: 'cart-shopping-list' }
  )
)
