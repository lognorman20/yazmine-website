import { useSyncExternalStore } from 'react'
import styles from './Services.module.css'

/** Comb-outs and house calls have no Acuity booking type yet, so visitors text Yazmine about them instead. */
type Action = 'book' | 'inquire'

type Specialty = {
  name: string
  description: string
  action: Action
}

const BUSINESS_SMS = 'sms:+15512575820'
const TOUCH_QUERY = '(pointer: coarse)'

function subscribeTouch(onChange: () => void) {
  const query = window.matchMedia(TOUCH_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Phones open a prefilled text; desktops can't reliably handle sms: links, so they go to Contact, which lists the number. */
function useCanText(): boolean {
  return useSyncExternalStore(subscribeTouch, () => window.matchMedia(TOUCH_QUERY).matches)
}

function inquireHref(service: string, canText: boolean): string {
  if (!canText) return '#contact'
  // "?&body=" is the form both iOS and Android Messages accept.
  return `${BUSINESS_SMS}?&body=${encodeURIComponent(`Hi Yazmine, I'm interested in ${service}.`)}`
}

const SPECIALTIES: readonly Specialty[] = [
  { name: 'Loc Maintenance & Styling', description: 'Retwists, barrel twists and protective loc styles.', action: 'book' },
  { name: 'Loc Repairs & Restoration', description: 'Thinning locs, breakage, reattachments and reconstruction.', action: 'book' },
  { name: 'Starter Locs', description: 'Begin your loc journey with personalized guidance.', action: 'book' },
  { name: 'Loc Comb-Outs', description: 'Detangling, wash, deep condition and blow-dry. $150/hr.', action: 'inquire' },
  { name: 'Natural Hair & Protective Styling', description: 'Braids, twists and natural hair care.', action: 'book' },
  { name: 'House Calls', description: 'Professional care in your own space. Terms apply.', action: 'inquire' },
]

export default function Services() {
  const canText = useCanText()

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
              {specialty.action === 'book' ? (
                <a href="#book" className={styles.action} aria-label={`Book ${specialty.name}`}>
                  Book
                </a>
              ) : (
                <a
                  href={inquireHref(specialty.name, canText)}
                  className={styles.action}
                  aria-label={canText ? `Text Yazmine about ${specialty.name}` : `Contact Yazmine about ${specialty.name}`}
                >
                  Inquire now
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
