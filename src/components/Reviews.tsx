import { useState } from 'react'
import styles from './Reviews.module.css'

/** Phones show this many until expanded; wider screens always show all. */
const PHONE_PREVIEW_COUNT = 3

type Review = {
  /** As shown on the review site; text-message reviews have no name. */
  name: string | null
  text: string
}

// Clients' wording kept as written, emoji removed.
const REVIEWS: readonly Review[] = [
  {
    name: 'Kensly C.',
    text: 'Yazmine did an amazing job installing my starter Locs, highly recommended to anyone looking to start the loc journey or simply maintain there Locs. My hair was parted evenly as well as braided very smoothly. She also washed and moisturized my dry hair very efficiently in addition she was very gentle and consistently made sure I was comfortable. Not only is she a good Loctian she\'s a good person as well.',
  },
  {
    name: 'Victor B.',
    text: 'Truly am grateful to be referred to Yazmine. Customer service was amazing, and the work was even more perfect.',
  },
  {
    name: 'LJ Da T.',
    text: 'She\'s very sweet, she took her time, the parts are very crisp! I wouldn\'t go no where else, I\'ll definitely be coming back!! 10/10',
  },
  {
    name: 'Serigne Fallou D.',
    text: 'Yaz the best in the game!, great patience with my tender head and always welcoming. One of the best in the game trying something new I was nervous but I\'m extremely happy with the results. Shout out to Yaz fr!',
  },
  {
    name: 'Lionn L.',
    text: 'Thank You Yasmine .. love my Rope Twist. Came in clutch for me and definitely will be returning again 5 stars Everything',
  },
  {
    name: null,
    text: 'My experience with Yazmine is always amazing. From the beginning to the end. I have been coming to her since November of 2023 when I started my loc journey and she has been my loctician ever since. She offers a wash with the retwist and you will always get your moneys worth. What I like most is that it\'s convenient for me and I always know I\'m gonna walk out the shop feeling 10x better.',
  },
  {
    name: null,
    text: 'Heads down. Perfection. We Locked In For Life .. make room clients.',
  },
]

function Stars() {
  return (
    <span className={styles.stars} role="img" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  )
}

export default function Reviews() {
  const [expanded, setExpanded] = useState(false)

  return (
    <section id="reviews" className={styles.section} aria-labelledby="reviews-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>The Client Experience</p>
        <h2 id="reviews-heading" className={styles.heading}>
          What Our Clients Say
        </h2>
        <ul id="reviews-list" className={styles.list}>
          {REVIEWS.map((review, index) => (
            <li
              key={review.text.slice(0, 32)}
              className={`${styles.card} ${index >= PHONE_PREVIEW_COUNT && !expanded ? styles.collapsed : ''}`}
            >
              <figure>
                <Stars />
                <blockquote className={styles.text}>
                  <p>{review.text}</p>
                </blockquote>
                <figcaption className={styles.name}>{review.name ?? 'Client'}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={expanded}
          aria-controls="reviews-list"
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? 'Show fewer reviews' : 'Show all reviews'}
        </button>
      </div>
    </section>
  )
}
