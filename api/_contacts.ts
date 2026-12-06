import { SMS_CONSENT_TEXT, type E164Phone, type Email, type Signup } from '../src/signup/signup.ts'
import { sql } from './_db.ts'

/** What Kit mirrors for one email-subscribed contact. */
export type KitContact = {
  id: string
  email: Email
  firstName: string | null
  phone: E164Phone | null
  smsOptIn: boolean
}

export type SignupMeta = { ip: string | null; at: Date }

type KitRow = { id: string; email: string; first_name: string | null; phone: string | null; sms_opt_in: boolean }

function toKitContact(row: KitRow): KitContact {
  return {
    id: row.id,
    email: row.email as Email,
    firstName: row.first_name,
    phone: row.phone as E164Phone | null,
    smsOptIn: row.sms_opt_in,
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === '23505'
}

/**
 * Upserts per the merge rule: match by email, then by phone; attach a channel only when no other row holds it;
 * when email and phone match different rows, update each channel on its own row. Safe to repeat.
 */
export async function recordSignup(signup: Signup, meta: SignupMeta): Promise<KitContact> {
  try {
    return await mergeSignup(signup, meta)
  } catch (error) {
    // A concurrent signup claimed the email or phone between our read and write; rerunning now finds that row.
    if (isUniqueViolation(error)) return mergeSignup(signup, meta)
    throw error
  }
}

async function mergeSignup(signup: Signup, { ip, at }: SignupMeta): Promise<KitContact> {
  const phone = signup.phone?.number ?? null
  const smsConsent = signup.phone?.smsConsent ?? false

  const [byEmail] = await sql<{ id: string }>`SELECT id FROM contacts WHERE email = ${signup.email}`
  const [byPhone] = phone ? await sql<{ id: string }>`SELECT id FROM contacts WHERE phone = ${phone}` : []

  if (!byEmail && !byPhone) {
    const [row] = await sql<KitRow>`
      INSERT INTO contacts (first_name, email, phone, email_consent_at, kit_sync_pending,
                            sms_consent_at, sms_consent_ip, sms_consent_text)
      VALUES (${signup.firstName}, ${signup.email}, ${phone}, ${at}, true,
              ${smsConsent ? at : null}, ${smsConsent ? ip : null}::inet, ${smsConsent ? SMS_CONSENT_TEXT : null})
      RETURNING id, email, first_name, phone, (sms_consent_at IS NOT NULL AND sms_opted_out_at IS NULL) AS sms_opt_in`
    return toKitContact(row)
  }

  const emailRowId = byEmail?.id ?? byPhone.id

  if (phone && !byPhone) {
    // The number is new to us, so any SMS consent on this row belonged to a different number.
    await sql`
      UPDATE contacts
      SET phone = ${phone}, sms_consent_at = NULL, sms_consent_ip = NULL, sms_consent_text = NULL,
          sms_opted_out_at = NULL, updated_at = now()
      WHERE id = ${emailRowId}`
  }
  if (smsConsent) {
    await sql`
      UPDATE contacts
      SET sms_consent_at = ${at}, sms_consent_ip = ${ip}::inet, sms_consent_text = ${SMS_CONSENT_TEXT},
          sms_opted_out_at = NULL, updated_at = now()
      WHERE phone = ${phone}`
  }

  const [row] = await sql<KitRow>`
    UPDATE contacts
    SET email = ${signup.email}, first_name = COALESCE(${signup.firstName}, first_name),
        email_consent_at = ${at}, email_opted_out_at = NULL, kit_sync_pending = true, updated_at = now()
    WHERE id = ${emailRowId}
    RETURNING id, email, first_name, phone, (sms_consent_at IS NOT NULL AND sms_opted_out_at IS NULL) AS sms_opt_in`
  return toKitContact(row)
}

/**
 * Records an opt-out that happened at `at`. The first opt-out wins on replay, and an opt-out older than the
 * latest consent is ignored so a late retry cannot undo a re-signup. Returns whether a row changed.
 */
export async function markEmailOptOut(email: Email, at: Date): Promise<boolean> {
  const rows = await sql`
    UPDATE contacts SET email_opted_out_at = ${at}, updated_at = now()
    WHERE email = ${email} AND email_opted_out_at IS NULL
      AND (email_consent_at IS NULL OR email_consent_at <= ${at})
    RETURNING id`
  return rows.length > 0
}

/** Email-subscribed contacts whose latest state has not reached Kit yet. */
export async function kitPending(): Promise<KitContact[]> {
  const rows = await sql<KitRow>`
    SELECT id, email, first_name, phone, (sms_consent_at IS NOT NULL AND sms_opted_out_at IS NULL) AS sms_opt_in
    FROM contacts
    WHERE kit_sync_pending AND email IS NOT NULL
      AND email_consent_at IS NOT NULL AND email_opted_out_at IS NULL
    ORDER BY updated_at`
  return rows.map(toKitContact)
}

export async function markKitSynced(contactId: string, kitSubscriberId: number, at: Date): Promise<void> {
  await sql`
    UPDATE contacts
    SET kit_subscriber_id = ${kitSubscriberId}, kit_synced_at = ${at}, kit_sync_pending = false, updated_at = now()
    WHERE id = ${contactId}`
}
