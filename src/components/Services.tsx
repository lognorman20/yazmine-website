import styles from './Services.module.css'

type Specialty = {
  name: string
  description: string
  /** Comb-outs and house calls have no Acuity booking type yet, so they go to Contact. */
  action: { label: string; href: string }
}

const BOOK = { label: 'Book', href: '#book' }
const ASK = { label: 'Ask Yazmine', href: '#contact' }

const SPECIALTIES: readonly Specialty[] = [
  { name: 'Loc Maintenance & Styling', description: 'Retwists, barrel twists and protective loc styles.', action: BOOK },
  { name: 'Loc Repairs & Restoration', description: 'Thinning locs, breakage, reattachments and reconstruction.', action: BOOK },
  { name: 'Starter Locs', description: 'Begin your loc journey with personalized guidance.', action: BOOK },
  { name: 'Loc Comb-Outs', description: 'Detangling, wash, deep condition and blow-dry. $150/hr.', action: ASK },
  { name: 'Natural Hair & Protective Styling', description: 'Braids, twists and natural hair care.', action: BOOK },
  { name: 'House Calls', description: 'Professional care in your own space. Terms apply.', action: ASK },
]

export default function Services() {
  return (
    <section id="services" className={styles.services} aria-labelledby="services-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Expert Care</p>
        <h2 id="services-heading" className={styles.heading}>
          Our Specialties
        </h2>

        <ul className={styles.grid}>
          {SPECIALTIES.map((specialty, index) => (
            <li key={specialty.name} className={styles.card}>
              <span className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className={styles.name}>{specialty.name}</h3>
              <p className={styles.description}>{specialty.description}</p>
              <a
                href={specialty.action.href}
                className={styles.action}
                aria-label={`${specialty.action.label === 'Book' ? 'Book' : 'Ask Yazmine about'} ${specialty.name}`}
              >
                {specialty.action.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
