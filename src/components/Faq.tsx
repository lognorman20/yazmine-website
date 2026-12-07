import styles from './Faq.module.css'

const FAQS = [
  {
    question: 'Are deposits required?',
    answer: 'Yes. A $60 deposit is required to book. It is non-refundable and is deducted from your total service amount.',
  },
  {
    question: 'What is your lateness policy?',
    answer:
      'There is a $25 fee once you are 20 minutes late. After 30 minutes, your appointment is cancelled and you will need to reschedule.',
  },
  {
    question: 'Can I reschedule my appointment?',
    answer:
      'Yes. Your first reschedule is free if the new date is in the same month as your original appointment. A second reschedule is $30, and a third is $45.',
  },
  {
    question: 'How can I pay?',
    answer: 'Cash, Zelle, or a Square invoice.',
  },
] as const

export default function Faq() {
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Before Your Visit</p>
        <h2 id="faq-heading" className={styles.heading}>
          Frequently Asked Questions
        </h2>
        <div className={styles.list}>
          {FAQS.map(({ question, answer }) => (
            <details key={question} className={styles.item}>
              <summary className={styles.question}>{question}</summary>
              <p className={styles.answer}>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
