import { createContext, useContext } from 'react'
import type { Cart, CatalogState, DrawerState, SyncState, Variant } from './cart'

export type CartContextValue = {
  catalog: CatalogState
  cart: Cart | null
  sync: SyncState
  drawer: DrawerState
  addToBag: (variant: Variant) => void
  setQuantity: (lineId: string, quantity: number) => void
  openBag: () => void
  closeBag: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
