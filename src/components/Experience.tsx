import styles from './Experience.module.css'

export default function Experience() {
  return (
    <section id="experience" className={styles.section} aria-labelledby="experience-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>The Luscious Experience</p>
        <h2 id="experience-heading" className={styles.heading}>
          More than an appointment.
        </h2>
        <p className={styles.body}>
          Intentional techniques and personalized education. Your hair deserves care that prioritizes its
          health without compromising your desired look.
        </p>
      </div>
    </section>
  )
}
