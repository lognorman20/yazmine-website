import { useCart } from '../cart/CartContext'
import { formatPrice } from '../data/products'
import styles from './Locsmithing.module.css'

const PRODUCT_ID = 'the-locsmithing-method'

function Cover() {
  return (
    <div className={styles.cover} aria-hidden="true">
      <svg className={styles.swooshes} viewBox="0 0 300 400" preserveAspectRatio="none">
        <path d="M-10 92 C 80 108, 180 60, 310 6" />
        <path d="M-10 114 C 100 118, 200 70, 310 34" />
        <path d="M40 -10 C 30 60, 90 110, 140 130" />
        <path d="M-10 330 C 90 280, 210 300, 310 248" />
        <path d="M-10 356 C 110 300, 220 330, 310 280" />
        <path d="M200 410 C 220 350, 260 320, 310 312" />
      </svg>
      <span className={styles.coverTitle}>
        The
        <br />
        Locsmithing
        <br />
        Method
      </span>
    </div>
  )
}

export default function Locsmithing() {
  const { catalog, addToBag } = useCart()
  const variant = catalog.status === 'ready' ? catalog.catalog[PRODUCT_ID]?.[0] : undefined

  return (
    <section id="education" className={styles.section} aria-labelledby="locsmithing-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Loc Education</p>
        <article className={styles.card}>
          <div className={styles.band}>
            <Cover />
          </div>
          <div className={styles.body}>
            <h2 id="locsmithing-heading" className={styles.heading}>
              The Locsmithing Method
            </h2>
            <p className={styles.description}>
              Discover my approach to intentional loc care and maintenance. Expand your knowledge and gain confidence in caring for locs through my digital video lesson.
            </p>
            <p className={styles.format}>The link to watch arrives in your order confirmation email.</p>
            {catalog.status === 'loading' ? (
              <p className={styles.price}>
                <span className={styles.pricePlaceholder} aria-hidden="true" />
                <span className="sr-only">Loading price</span>
              </p>
            ) : (
              variant && <p className={styles.price}>{formatPrice(variant.priceCents)}</p>
            )}
            {variant?.availableForSale ? (
              <button
                type="button"
                className={styles.button}
                onClick={() => addToBag(variant)}
                aria-label="Add The Locsmithing Method video to bag"
              >
                I want to learn!
              </button>
            ) : (
              <button type="button" className={styles.button} disabled>
                {catalog.status === 'loading' ? 'I want to learn!' : 'Coming soon'}
              </button>
            )}
          </div>
        </article>
      </div>
    </section>
  )
}
