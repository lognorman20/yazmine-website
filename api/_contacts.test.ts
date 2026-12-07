import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { SMS_CONSENT_TEXT, parseSignup, type Email, type Signup } from '../src/signup/signup.ts'
import { kitPending, markEmailOptOut, recordSignup } from './_contacts.ts'
import { openTestDb } from './_testDb.ts'

type Row = {
  id: string
  first_name: string | null
  email: string | null
  phone: string | null
  email_consent_at: Date | null
  email_opted_out_at: Date | null
  kit_sync_pending: boolean
  sms_consent_at: Date | null
  sms_consent_ip: string | null
  sms_consent_text: string | null
  sms_opted_out_at: Date | null
}

let db: PGlite
let close: () => Promise<void>

before(async () => ({ db, close } = await openTestDb()))
after(() => close())
beforeEach(() => db.exec('TRUNCATE contacts'))

async function rows(): Promise<Row[]> {
  return (await db.query<Row>('SELECT * FROM contacts ORDER BY created_at, email')).rows
}

/** Parses like the form, but also builds phone-less signups: the form now requires a phone, yet storage must still merge older phone-less contacts. */
function signup(body: Record<string, unknown>): Signup {
  const parsed = parseSignup(body.phone === undefined ? { ...body, phone: '2125550000' } : body)
  assert.equal(parsed.kind, 'ok')
  const result = (parsed as { signup: Signup }).signup
  return body.phone === undefined ? { ...result, phone: null } : result
}

const T1 = new Date('2026-12-01T10:00:00Z')
const T2 = new Date('2026-12-02T10:00:00Z')
const T3 = new Date('2026-12-03T10:00:00Z')
const meta = (at: Date) => ({ ip: '203.0.113.7', at })

test('an email-only signup stores one email-subscribed row waiting for Kit', async () => {
  const contact = await recordSignup(signup({ email: 'Ada@Example.com', firstName: 'Ada' }), meta(T1))
  const [row, ...rest] = await rows()
  assert.equal(rest.length, 0)
  assert.equal(row.email, 'ada@example.com')
  assert.equal(row.first_name, 'Ada')
  assert.deepEqual(row.email_consent_at, T1)
  assert.equal(row.kit_sync_pending, true)
  assert.equal(row.phone, null)
  assert.equal(row.sms_consent_at, null)
  assert.deepEqual(contact, { id: row.id, email: 'ada@example.com', firstName: 'Ada', phone: null, smsOptIn: false })
})

test('an email and phone signup with SMS consent stores the E.164 phone and the consent proof', async () => {
  const contact = await recordSignup(
    signup({ email: 'ada@example.com', phone: '(212) 555-0142', smsConsent: true }),
    meta(T1),
  )
  const [row] = await rows()
  assert.equal(row.phone, '+12125550142')
  assert.deepEqual(row.sms_consent_at, T1)
  assert.equal(row.sms_consent_ip, '203.0.113.7')
  assert.equal(row.sms_consent_text, SMS_CONSENT_TEXT)
  assert.equal(row.kit_sync_pending, true)
  assert.equal(contact.smsOptIn, true)
})

test('a phone given without the SMS box is stored with no SMS consent', async () => {
  const contact = await recordSignup(signup({ email: 'ada@example.com', phone: '212-555-0142' }), meta(T1))
  const [row] = await rows()
  assert.equal(row.phone, '+12125550142')
  assert.equal(row.sms_consent_at, null)
  assert.equal(row.sms_consent_text, null)
  assert.equal(contact.smsOptIn, false)
})

test('a signup matching an existing email updates that row instead of adding one', async () => {
  await recordSignup(signup({ email: 'ada@example.com', firstName: 'Ada' }), meta(T1))
  await recordSignup(signup({ email: 'ADA@example.com', firstName: 'Augusta' }), meta(T2))
  await recordSignup(signup({ email: 'ada@example.com' }), meta(T3))
  const all = await rows()
  assert.equal(all.length, 1)
  assert.equal(all[0].first_name, 'Augusta', 'a blank first name keeps the one on file')
  assert.deepEqual(all[0].email_consent_at, T3)
})

test('a signup matching an existing phone attaches the email to that row', async () => {
  await db.query(`INSERT INTO contacts (phone) VALUES ('+12125550142')`)
  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true }), meta(T1))
  const all = await rows()
  assert.equal(all.length, 1)
  assert.equal(all[0].email, 'ada@example.com')
  assert.deepEqual(all[0].sms_consent_at, T1)
})

test('an email and phone that match two different rows update each row and merge nothing', async () => {
  await recordSignup(signup({ email: 'ada@example.com' }), meta(T1))
  await recordSignup(signup({ email: 'grace@example.com', phone: '2125550142' }), meta(T1))
  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true }), meta(T2))

  const all = await rows()
  assert.equal(all.length, 2)
  const ada = all.find((r) => r.email === 'ada@example.com')!
  const grace = all.find((r) => r.email === 'grace@example.com')!
  assert.equal(ada.phone, null, 'the phone stays on the row that already holds it')
  assert.deepEqual(ada.email_consent_at, T2)
  assert.equal(grace.phone, '+12125550142')
  assert.deepEqual(grace.sms_consent_at, T2, 'the SMS consent lands on the row holding the phone')
})

test('a new phone on an existing row replaces the old number and drops its SMS consent', async () => {
  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true }), meta(T1))
  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550199' }), meta(T2))
  const [row] = await rows()
  assert.equal(row.phone, '+12125550199')
  assert.equal(row.sms_consent_at, null)
})

test('re-consenting after an opt-out clears the opt-out on both channels', async () => {
  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true }), meta(T1))
  await db.query(`UPDATE contacts SET sms_opted_out_at = $1`, [T2])
  assert.equal(await markEmailOptOut('ada@example.com' as Email, T2), true)

  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true }), meta(T3))
  const [row] = await rows()
  assert.equal(row.email_opted_out_at, null)
  assert.equal(row.sms_opted_out_at, null)
  assert.deepEqual(row.email_consent_at, T3)
  assert.deepEqual(row.sms_consent_at, T3)
  assert.equal(row.kit_sync_pending, true)
})

test('the same signup twice, even concurrently, leaves one row', async () => {
  const body = signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true })
  await Promise.all([recordSignup(body, meta(T1)), recordSignup(body, meta(T1))])
  await recordSignup(body, meta(T1))
  assert.equal((await rows()).length, 1)
})

test('an opt-out keeps its first timestamp on replay and ignores events older than the latest consent', async () => {
  await recordSignup(signup({ email: 'ada@example.com' }), meta(T2))
  assert.equal(await markEmailOptOut('ada@example.com' as Email, T1), false, 'older than the consent')
  assert.equal((await rows())[0].email_opted_out_at, null)

  assert.equal(await markEmailOptOut('ada@example.com' as Email, T3), true)
  assert.equal(await markEmailOptOut('ada@example.com' as Email, new Date('2026-12-04T10:00:00Z')), false)
  assert.deepEqual((await rows())[0].email_opted_out_at, T3)
})

test('kitPending lists only email-subscribed rows waiting for Kit', async () => {
  await recordSignup(signup({ email: 'ada@example.com', phone: '2125550142', smsConsent: true }), meta(T1))
  await recordSignup(signup({ email: 'grace@example.com' }), meta(T1))
  await markEmailOptOut('grace@example.com' as Email, T2)
  await db.query(`INSERT INTO contacts (phone, kit_sync_pending) VALUES ('+12125550100', true)`)

  const pending = await kitPending()
  assert.deepEqual(
    pending.map(({ email, phone, smsOptIn }) => ({ email, phone, smsOptIn })),
    [{ email: 'ada@example.com', phone: '+12125550142', smsOptIn: true }],
  )
})
