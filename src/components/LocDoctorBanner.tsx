import { BOOKING_URL } from '../data/booking'
import styles from './LocDoctorBanner.module.css'

export default function LocDoctorBanner() {
  return (
    <section id="home" className={styles.banner} aria-labelledby="banner-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Brooklyn · New York</p>
        <h1 id="banner-heading" className={styles.title}>
          Brooklyn&rsquo;s Loc Doctor.
        </h1>
        <p className={styles.tagline}>Healthy Hair. Intentional Care.</p>
        <p className={styles.body}>
          Specializing in loc maintenance, restoration and natural hair care.
        </p>
        <div className={styles.actions}>
          <a href={BOOKING_URL} className={styles.primary}>
            Book an Appointment
          </a>
          <a href="#products" className={styles.secondary}>
            Shop Hair Care
          </a>
        </div>
      </div>
    </section>
  )
}
