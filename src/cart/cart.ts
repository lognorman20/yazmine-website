import { PRODUCTS_BY_ID, isProductId, type Product, type ProductId } from '../data/products.ts'

export const MAX_QUANTITY = 20

export type Variant = { id: string; title: string | null; priceCents: number; availableForSale: boolean }

export type Catalog = Partial<Record<ProductId, Variant[]>>

export type CartLine = {
  lineId: string
  variantId: string
  product: Product
  variantTitle: string | null
  quantity: number
  lineTotalCents: number
}

export type Cart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  subtotalCents: number
  lines: CartLine[]
}

export type CatalogState = { status: 'loading' } | { status: 'ready'; catalog: Catalog } | { status: 'error' }

export type SyncState = { status: 'idle' } | { status: 'pending' } | { status: 'error'; message: string }

export type DrawerState = 'closed' | 'bag'

type Money = { amount: string }

export type RawCart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  cost: { subtotalAmount: Money }
  lines: {
    nodes: {
      id: string
      quantity: number
      cost: { totalAmount: Money }
      merchandise: { id?: string; title?: string; product?: { handle: string } }
    }[]
  }
}

export type RawCatalog = {
  products: {
    nodes: {
      handle: string
      variants: { nodes: { id: string; title: string; availableForSale: boolean; price: Money }[] }
    }[]
  }
}

export const CART_FRAGMENT = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost { subtotalAmount { amount } }
    lines(first: 50) {
      nodes {
        id
        quantity
        cost { totalAmount { amount } }
        merchandise { ... on ProductVariant { id title product { handle } } }
      }
    }
  }
`

// MoneyV2.amount is a decimal string; rounding absorbs float error like 19.99 * 100.
export function toCents(money: Money) {
  return Math.round(Number(money.amount) * 100)
}

// Shopify names the only variant of a product without options "Default Title".
function variantTitle(title: string | undefined) {
  return !title || title === 'Default Title' ? null : title
}

export function parseCart(raw: RawCart): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    subtotalCents: toCents(raw.cost.subtotalAmount),
    lines: raw.lines.nodes.flatMap((line) => {
      const { id, title, product } = line.merchandise
      if (!id || !product || !isProductId(product.handle)) return []
      return [
        {
          lineId: line.id,
          variantId: id,
          product: PRODUCTS_BY_ID[product.handle],
          variantTitle: variantTitle(title),
          quantity: line.quantity,
          lineTotalCents: toCents(line.cost.totalAmount),
        },
      ]
    }),
  }
}

export function parseCatalog(raw: RawCatalog): Catalog {
  const catalog: Catalog = {}
  for (const product of raw.products.nodes) {
    if (!isProductId(product.handle) || product.variants.nodes.length === 0) continue
    catalog[product.handle] = product.variants.nodes.map((variant) => ({
      id: variant.id,
      title: variantTitle(variant.title),
      priceCents: toCents(variant.price),
      availableForSale: variant.availableForSale,
    }))
  }
  return catalog
}
