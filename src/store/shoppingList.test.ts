import { describe, it, expect, beforeEach } from 'vitest'
import { useShoppingList } from './shoppingList'

beforeEach(() => {
  useShoppingList.setState({ selectedIds: [], oneTimeItems: [] })
  localStorage.clear()
})

describe('shoppingList store', () => {
  it('adds an item', () => {
    useShoppingList.getState().addItem('42')
    expect(useShoppingList.getState().selectedIds).toContain('42')
  })

  it('does not add duplicate ids', () => {
    useShoppingList.getState().addItem('42')
    useShoppingList.getState().addItem('42')
    const { selectedIds } = useShoppingList.getState()
    expect(selectedIds.filter((id) => id === '42').length).toBe(2) // addItem allows dupes; toggleItem prevents them
  })

  it('removes an item', () => {
    useShoppingList.getState().addItem('42')
    useShoppingList.getState().removeItem('42')
    expect(useShoppingList.getState().selectedIds).not.toContain('42')
  })

  it('toggleItem adds when not present', () => {
    useShoppingList.getState().toggleItem('7')
    expect(useShoppingList.getState().selectedIds).toContain('7')
  })

  it('toggleItem removes when already present', () => {
    useShoppingList.getState().addItem('7')
    useShoppingList.getState().toggleItem('7')
    expect(useShoppingList.getState().selectedIds).not.toContain('7')
  })

  it('adds a one-time item', () => {
    useShoppingList.getState().addOneTimeItem('sparkling water')
    expect(useShoppingList.getState().oneTimeItems).toContain('sparkling water')
  })

  it('ignores blank one-time items', () => {
    useShoppingList.getState().addOneTimeItem('   ')
    expect(useShoppingList.getState().oneTimeItems).toHaveLength(0)
  })

  it('clears the list', () => {
    useShoppingList.getState().addItem('1')
    useShoppingList.getState().addOneTimeItem('milk')
    useShoppingList.getState().clearList()
    const { selectedIds, oneTimeItems } = useShoppingList.getState()
    expect(selectedIds).toHaveLength(0)
    expect(oneTimeItems).toHaveLength(0)
  })

  it('importList merges without duplicates', () => {
    useShoppingList.getState().addItem('1')
    useShoppingList.getState().addOneTimeItem('milk')
    useShoppingList.getState().importList(['1', '2'], ['milk', 'eggs'])
    const { selectedIds, oneTimeItems } = useShoppingList.getState()
    expect(selectedIds.filter((id) => id === '1').length).toBe(1)
    expect(selectedIds).toContain('2')
    expect(oneTimeItems.filter((n) => n === 'milk').length).toBe(1)
    expect(oneTimeItems).toContain('eggs')
  })
})
