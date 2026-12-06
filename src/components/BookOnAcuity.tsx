import { BOOKING_URL } from '../data/booking'
import styles from './BookOnAcuity.module.css'

export default function BookOnAcuity() {
  return (
    <section id="book" className={styles.section} aria-labelledby="book-heading">
      <div className={styles.inner}>
        <h2 id="book-heading" className={styles.heading}>
          Book an Appointment
        </h2>
        <p className={styles.text}>Choose your service, date, and time on my Acuity scheduling page.</p>
        <a href={BOOKING_URL} className={styles.button}>
          Book on Acuity
        </a>
      </div>
    </section>
  )
}
