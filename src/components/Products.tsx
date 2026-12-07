import { useState } from 'react'
import type { CatalogState, Variant } from '../cart/cart'
import { useCart } from '../cart/CartContext'
import { PRODUCTS, formatPrice, type Product } from '../data/products'
import styles from './Products.module.css'

export default function Products() {
  const { catalog, addToBag } = useCart()

  return (
    <section id="products" className={styles.products} aria-labelledby="products-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Shop the Collection</p>
        <h2 id="products-heading" className={styles.heading}>
          The Luscious Hair Care Collection
        </h2>
        <p className={styles.intro}>Healthy hair starts with intentional care.</p>
        {catalog.status === 'error' && (
          <p className={styles.catalogError} role="status">
            The shop is offline right now, so prices and the bag are unavailable.
          </p>
        )}

        <div className={styles.grid}>
          {PRODUCTS.filter((product) => !product.digital).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              catalog={catalog}
              onAdd={addToBag}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

type ProductCardProps = {
  product: Product
  catalog: CatalogState
  onAdd: (variant: Variant) => void
}

function ProductCard({ product, catalog, onAdd }: ProductCardProps) {
  const variants = catalog.status === 'ready' ? (catalog.catalog[product.id] ?? []) : []
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const variant = variants.find((option) => option.id === selectedId) ?? variants[0]
  const soldOut = variant?.availableForSale === false

  return (
    <article className={styles.product}>
      <img
        className={styles.image}
        src={product.image}
        alt={product.name}
        loading="lazy"
        width={900}
        height={900}
      />
      <div className={styles.productText}>
        <h3 className={styles.productName}>{product.name}</h3>
        {catalog.status === 'loading' ? (
          <p className={styles.price}>
            <span className={styles.pricePlaceholder} aria-hidden="true" />
            <span className="sr-only">Loading price</span>
          </p>
        ) : (
          variant && <p className={styles.price}>{formatPrice(variant.priceCents)}</p>
        )}
        <p className={styles.description}>{product.description}</p>
        <div className={styles.actions}>
          {variants.length > 1 && (
            <fieldset className={styles.sizes}>
              <legend className="sr-only">{product.name} size</legend>
              {variants.map((option) => (
                <label key={option.id} className={styles.size}>
                  <input
                    type="radio"
                    name={`${product.id}-size`}
                    value={option.id}
                    checked={option.id === variant?.id}
                    onChange={() => setSelectedId(option.id)}
                  />
                  <span>{option.title}</span>
                </label>
              ))}
            </fieldset>
          )}
          <button
            type="button"
            className={styles.addButton}
            onClick={() => variant && onAdd(variant)}
            disabled={!variant?.availableForSale}
            aria-label={
              soldOut ? `${product.name} is sold out` : `Add ${[product.name, variant?.title].filter(Boolean).join(', ')} to bag`
            }
          >
            {soldOut ? 'Sold out' : 'Add to bag'}
          </button>
        </div>
      </div>
    </article>
  )
}
