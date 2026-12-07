import { HEADSHOT_SRC } from '../data/media'
import styles from './About.module.css'

const CANVAS_REBEL_INTERVIEW_URL = 'https://canvasrebel.com/meet-yazmine-taylor/'

const ABOUT_COPY = [
  'Born and raised in Brooklyn, New York, with Honduran and Garifuna roots, my passion for hair began at a young age. From practicing braids on my Black dolls to styling family and friends, what started as a childhood hobby eventually became my career.',
  'While attending college, I was introduced to the world of locs and discovered my passion for loc care. After graduating college, I took a leap of faith, leaving my 9-to-5 in June 2023 to pursue LusciousbyYazmine full-time, transitioning from a home-based business to a professional salon setting.',
  'Today, known as the Loc Doctor, I specialize in loc maintenance, restoration and natural hair care. My approach prioritizes hair health, education and personalized care without compromising aesthetics.',
  'My passion for healthy hair and connection to my heritage inspired me to develop my own hair-care collection, featuring Rosemary & Fenugreek Oil, authentic Honduran Batana Butter and other hair-care essentials.',
  'LusciousbyYazmine is a reflection of my passion, culture and commitment to helping others achieve and maintain healthy hair.',
]

export default function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-heading">
      <div className={styles.inner}>
        <div className={styles.imageCol}>
          <img
            className={styles.portrait}
            src={HEADSHOT_SRC}
            alt="Yazmine Taylor"
            decoding="async"
          />
        </div>

        <div className={styles.textCol}>
          <p className={styles.eyebrow}>Meet the Founder</p>
          <h2 id="about-heading" className={styles.heading}>
            The Hands Behind LusciousbyYazmine
          </h2>
          {ABOUT_COPY.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
          <p className={styles.signoff}>If it&rsquo;s not Luscious, it&rsquo;s lacking.</p>
          <a
            href={CANVAS_REBEL_INTERVIEW_URL}
            className={styles.featured}
            aria-label="Read Yazmine's CanvasRebel interview (opens in a new tab)"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.featuredLabel}>As featured in</span>
            <span className={styles.featuredName}>CanvasRebel</span>
            <span className={styles.featuredCta}>Read the interview</span>
          </a>
        </div>
      </div>
    </section>
  )
}
