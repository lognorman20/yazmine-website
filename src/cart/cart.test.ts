import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseCart, parseCatalog, type RawCart } from './cart.ts'

function rawLine(id: string, handle: string | undefined, quantity: number, total: string, title = 'Default Title') {
  return {
    id,
    quantity,
    cost: { totalAmount: { amount: total } },
    merchandise: handle ? { id: `gid://shopify/ProductVariant/${id}`, title, product: { handle } } : {},
  }
}

const rawCart: RawCart = {
  id: 'gid://shopify/Cart/abc',
  checkoutUrl: 'https://example.myshopify.com/cart/c/abc',
  totalQuantity: 5,
  cost: { subtotalAmount: { amount: '79.97' } },
  lines: {
    nodes: [
      rawLine('1', 'rosemary-oil', 2, '39.98'),
      rawLine('2', 'batana-butter', 1, '19.99', '1 oz'),
      rawLine('3', 'gift-card', 1, '20.0'),
      rawLine('4', undefined, 1, '0.0'),
    ],
  },
}

test('parseCart converts decimal money to integer cents', () => {
  const cart = parseCart(rawCart)
  assert.equal(cart.subtotalCents, 7997)
  assert.deepEqual(
    cart.lines.map((line) => [line.lineId, line.product.id, line.variantTitle, line.quantity, line.lineTotalCents]),
    [
      ['1', 'rosemary-oil', null, 2, 3998],
      ['2', 'batana-butter', '1 oz', 1, 1999],
    ],
  )
})

test('parseCart drops lines whose handle is not a local product', () => {
  const cart = parseCart(rawCart)
  assert.equal(cart.lines.some((line) => line.lineId === '3' || line.lineId === '4'), false)
  assert.equal(cart.id, 'gid://shopify/Cart/abc')
  assert.equal(cart.checkoutUrl, 'https://example.myshopify.com/cart/c/abc')
  assert.equal(cart.totalQuantity, 5)
})

test('parseCatalog keeps every size and skips unknown products', () => {
  const variant = (id: string, title: string, amount: string, availableForSale = true) => ({
    id,
    title,
    availableForSale,
    price: { amount },
  })
  const catalog = parseCatalog({
    products: {
      nodes: [
        { handle: 'batana-butter', variants: { nodes: [variant('v1', 'Large', '75.0'), variant('v2', '1 oz', '25.0')] } },
        { handle: 'satin-bonnet', variants: { nodes: [variant('v3', 'Default Title', '15.5', false)] } },
        { handle: 'mystery-box', variants: { nodes: [variant('v4', 'Default Title', '9.0')] } },
        { handle: 'satin-durag', variants: { nodes: [] } },
      ],
    },
  })
  assert.deepEqual(catalog, {
    'batana-butter': [
      { id: 'v1', title: 'Large', priceCents: 7500, availableForSale: true },
      { id: 'v2', title: '1 oz', priceCents: 2500, availableForSale: true },
    ],
    'satin-bonnet': [{ id: 'v3', title: null, priceCents: 1550, availableForSale: false }],
  })
})
