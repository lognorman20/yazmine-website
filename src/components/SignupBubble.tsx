import styles from './SignupBubble.module.css'

export default function SignupBubble({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className={styles.bubble} onClick={onClick}>
      Join my newsletter
    </button>
  )
}
