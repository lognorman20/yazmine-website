import type { CatalogState, Variant } from '../cart/cart'
import { useCart } from '../cart/CartContext'
import { formatPrice } from '../data/products'
import styles from './BatanaFeature.module.css'

const ONE_OUNCE = /1\s*oz/i

function findOneOunce(catalog: CatalogState): Variant | undefined {
  if (catalog.status !== 'ready') return undefined
  return catalog.catalog['batana-butter']?.find((variant) => ONE_OUNCE.test(variant.title ?? ''))
}

export default function BatanaFeature() {
  const { catalog, addToBag } = useCart()
  const variant = findOneOunce(catalog)

  return (
    <section id="batana" className={styles.section} aria-labelledby="batana-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Honduras → Brooklyn</p>
        <img
          className={styles.image}
          src="/media/yazmine_products/batana-1oz.jpg"
          alt="Batana Butter, 1 oz jar"
          loading="lazy"
          width={900}
          height={900}
        />
        <h2 id="batana-heading" className={styles.heading}>
          Authentic Honduran Batana Butter
        </h2>
        <p className={styles.body}>
          Rooted in heritage. Rich, nourishing care for dry hair, inspired by our Honduran roots.
        </p>
        {catalog.status === 'loading' ? (
          <button type="button" className={styles.button} disabled>
            Add 1 oz to bag
          </button>
        ) : variant?.availableForSale ? (
          <button
            type="button"
            className={styles.button}
            onClick={() => addToBag(variant)}
            aria-label={`Add Authentic Honduran Batana Butter, ${variant.title} to bag`}
          >
            Add 1 oz to bag · {formatPrice(variant.priceCents)}
          </button>
        ) : variant ? (
          <button
            type="button"
            className={styles.button}
            disabled
            aria-label="Authentic Honduran Batana Butter, 1 oz is sold out"
          >
            1 oz sold out
          </button>
        ) : (
          <a href="#products" className={styles.shopLink}>
            See Batana Butter in the shop
          </a>
        )}
      </div>
    </section>
  )
}
