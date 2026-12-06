import { BOOKABLE_SERVICES, SERVICE_CATEGORIES } from '../booking/config'
import { acuityServiceUrl } from '../data/booking'
import { formatPrice } from '../data/products'
import styles from './Booking.module.css'

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours && `${hours} hr`, rest && `${rest} min`].filter(Boolean).join(' ')
}

export default function Booking() {
  return (
    <section id="book" className={styles.section} aria-labelledby="book-heading">
      <div className={styles.inner}>
        <h2 id="book-heading" className={styles.heading}>
          Book an Appointment
        </h2>
        <p className={styles.lead}>Choose a service, then pick your date and time on Acuity.</p>

        <div className={styles.categories}>
          {SERVICE_CATEGORIES.map((category) => (
            <details key={category} className={styles.category}>
              <summary className={styles.categoryName}>{category}</summary>
              <ul className={styles.services}>
                {BOOKABLE_SERVICES.filter((service) => service.category === category).map((service) => (
                  <li key={service.id}>
                    <a
                      href={acuityServiceUrl(service.acuityId)}
                      className={styles.serviceOption}
                      aria-label={`Book ${category}: ${service.name} on Acuity`}
                    >
                      <span className={styles.serviceText}>
                        <span className={styles.serviceName}>{service.name}</span>
                        <span className={styles.serviceMeta}>
                          {formatDuration(service.durationMinutes)} · {formatPrice(service.priceCents)}
                        </span>
                        {service.note && <span className={styles.serviceNote}>{service.note}</span>}
                      </span>
                      <span className={styles.bookLabel} aria-hidden="true">
                        Book
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
