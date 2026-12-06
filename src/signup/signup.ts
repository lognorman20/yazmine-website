export type Email = string & { readonly __brand: 'Email' }
export type E164Phone = string & { readonly __brand: 'E164Phone' }

export type Signup = {
  firstName: string | null
  email: Email
  phone: { number: E164Phone; smsConsent: boolean } | null
}

export type SignupField = 'body' | 'firstName' | 'email' | 'phone' | 'smsConsent'

export type ParsedSignup =
  | { kind: 'ok'; signup: Signup }
  | { kind: 'spam' }
  | { kind: 'invalid'; field: SignupField }

/** Shown as the checkbox label and stored verbatim in sms_consent_text as proof of what the person agreed to. */
export const SMS_CONSENT_TEXT =
  'Text me announcements from LusciousbyYazmine when texts start. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help.'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_CHARS = /^[\d\s().+-]+$/
// NANP: area code and exchange both start with 2-9.
const NANP_DIGITS = /^[2-9]\d{2}[2-9]\d{6}$/

export function parseEmail(value: unknown): Email | null {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  return email.length <= 254 && EMAIL_PATTERN.test(email) ? (email as Email) : null
}

/** US numbers only, in any common format; returns +1XXXXXXXXXX. */
export function parseUsPhone(value: string): E164Phone | null {
  const trimmed = value.trim()
  if (trimmed.length > 30 || !PHONE_CHARS.test(trimmed)) return null
  const digits = trimmed.replace(/\D/g, '')
  const plus = trimmed.startsWith('+')
  const national =
    digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : !plus && digits.length === 10 ? digits : null
  return national && NANP_DIGITS.test(national) ? (`+1${national}` as E164Phone) : null
}

function optionalText(value: unknown, maxLength: number): string | null | undefined {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (trimmed.length > maxLength) return undefined
  return trimmed === '' ? null : trimmed
}

export function parseSignup(body: unknown): ParsedSignup {
  if (typeof body !== 'object' || body === null) return { kind: 'invalid', field: 'body' }
  const raw = body as Record<string, unknown>

  if (typeof raw.website === 'string' && raw.website.trim() !== '') return { kind: 'spam' }

  const email = parseEmail(raw.email)
  if (!email) return { kind: 'invalid', field: 'email' }

  const phoneText = optionalText(raw.phone, 30)
  if (phoneText === undefined) return { kind: 'invalid', field: 'phone' }
  const phone = phoneText === null ? null : parseUsPhone(phoneText)
  if (phoneText !== null && !phone) return { kind: 'invalid', field: 'phone' }

  if (raw.smsConsent !== undefined && typeof raw.smsConsent !== 'boolean') return { kind: 'invalid', field: 'smsConsent' }
  const smsConsent = raw.smsConsent === true
  if (smsConsent && !phone) return { kind: 'invalid', field: 'smsConsent' }

  const firstName = optionalText(raw.firstName, 100)
  if (firstName === undefined) return { kind: 'invalid', field: 'firstName' }

  return { kind: 'ok', signup: { firstName, email, phone: phone ? { number: phone, smsConsent } : null } }
}
