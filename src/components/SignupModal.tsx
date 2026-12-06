import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { SMS_CONSENT_TEXT, parseSignup, type SignupField } from '../signup/signup'
import styles from './SignupModal.module.css'

type InputField = 'firstName' | 'email' | 'phone'

type Status =
  | { kind: 'editing'; error: { field: InputField | 'form'; message: string } | null }
  | { kind: 'sending' }
  | { kind: 'joined'; texts: boolean }

const FIELD_ERRORS: Record<SignupField, { field: InputField | 'form'; message: string }> = {
  email: { field: 'email', message: 'Enter your email address, like name@example.com.' },
  phone: { field: 'phone', message: 'Enter a US phone number with area code, like (212) 555-0142.' },
  firstName: { field: 'firstName', message: 'Keep your first name under 100 characters.' },
  smsConsent: { field: 'phone', message: 'Add a phone number to get texts.' },
  body: { field: 'form', message: 'Something went wrong. Try again.' },
}

const FAILED = { field: 'form', message: "We couldn't sign you up just now. Try again in a minute." } as const

type Props = {
  onJoined: () => void
  onClose: () => void
}

export default function SignupModal({ onJoined, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRefs = useRef<Partial<Record<InputField, HTMLInputElement | null>>>({})
  const successRef = useRef<HTMLParagraphElement>(null)
  const id = useId()

  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [smsConsent, setSmsConsent] = useState(false)
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'editing', error: null })

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    if (status.kind === 'joined') successRef.current?.focus()
  }, [status.kind])

  const hasPhone = phone.trim() !== ''
  const error = status.kind === 'editing' ? status.error : null

  function showError(next: { field: InputField | 'form'; message: string }) {
    setStatus({ kind: 'editing', error: next })
    if (next.field !== 'form') inputRefs.current[next.field]?.focus()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status.kind === 'sending') return
    const body = { firstName, email, phone, smsConsent: hasPhone && smsConsent, website }
    const parsed = parseSignup(body)
    if (parsed.kind === 'invalid') return showError(FIELD_ERRORS[parsed.field])

    setStatus({ kind: 'sending' })
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (response.ok) {
        setStatus({ kind: 'joined', texts: body.smsConsent })
        onJoined()
        return
      }
      const result = (await response.json().catch(() => null)) as { field?: SignupField } | null
      showError(result?.field && result.field in FIELD_ERRORS ? FIELD_ERRORS[result.field] : FAILED)
    } catch {
      showError(FAILED)
    }
  }

  function fieldProps(field: InputField) {
    const invalid = error?.field === field
    return {
      id: `${id}-${field}`,
      ref: (element: HTMLInputElement | null) => {
        inputRefs.current[field] = element
      },
      'aria-invalid': invalid || undefined,
      'aria-describedby': invalid ? `${id}-${field}-error` : undefined,
    }
  }

  function fieldError(field: InputField) {
    return error?.field === field ? (
      <p id={`${id}-${field}-error`} className={styles.fieldError}>
        {error.message}
      </p>
    ) : null
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      <div className={styles.sheet}>
        <div className={styles.header}>
          <h2 id={`${id}-title`} className={styles.title}>
            Hear from Yazmine first
          </h2>
          <button type="button" className={styles.close} aria-label="Close" onClick={() => dialogRef.current?.close()}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.closeIcon} fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {status.kind === 'joined' ? (
          <p ref={successRef} tabIndex={-1} className={styles.success}>
            {status.texts
              ? "You're on Yazmine's email list, and she'll text you once texts start."
              : "You're on Yazmine's email list. Watch your inbox for openings and product drops."}
          </p>
        ) : (
          <form className={styles.form} onSubmit={submit} noValidate>
            <p className={styles.lead}>Openings, product drops, and news by email. Add your phone if you want texts once they start.</p>

            <div className={styles.field}>
              <label htmlFor={`${id}-firstName`} className={styles.label}>
                First name <span className={styles.optional}>(optional)</span>
              </label>
              <input
                {...fieldProps('firstName')}
                type="text"
                autoComplete="given-name"
                maxLength={100}
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
              />
              {fieldError('firstName')}
            </div>

            <div className={styles.field}>
              <label htmlFor={`${id}-email`} className={styles.label}>
                Email
              </label>
              <input
                {...fieldProps('email')}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              {fieldError('email')}
            </div>

            <div className={styles.field}>
              <label htmlFor={`${id}-phone`} className={styles.label}>
                Phone <span className={styles.optional}>(optional, US only)</span>
              </label>
              <input
                {...fieldProps('phone')}
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value)
                  if (event.target.value.trim() === '') setSmsConsent(false)
                }}
              />
              {fieldError('phone')}
            </div>

            {hasPhone && (
              <label className={styles.check}>
                <input type="checkbox" checked={smsConsent} onChange={(event) => setSmsConsent(event.target.checked)} />
                <span>{SMS_CONSENT_TEXT}</span>
              </label>
            )}

            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor={`${id}-website`}>Website</label>
              <input
                id={`${id}-website`}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </div>

            {error?.field === 'form' && (
              <p className={styles.formError} role="alert">
                {error.message}
              </p>
            )}

            <button type="submit" className={styles.submit} aria-disabled={status.kind === 'sending' || undefined}>
              {status.kind === 'sending' ? 'Signing you up…' : 'Sign me up'}
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}
