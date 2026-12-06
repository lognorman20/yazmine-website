import assert from 'node:assert/strict'
import { after, afterEach, before, beforeEach, test } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { openTestDb } from './_testDb.ts'
import { POST } from './kit-webhook.ts'

const SECRET = 'test-webhook-token'
const CONSENT = new Date('2026-12-01T10:00:00Z')

let db: PGlite
let close: () => Promise<void>

before(async () => ({ db, close } = await openTestDb()))
after(() => close())
beforeEach(async () => {
  process.env.KIT_WEBHOOK_SECRET = SECRET
  await db.exec('TRUNCATE contacts')
  await db.query(`INSERT INTO contacts (email, email_consent_at) VALUES ('ada@example.com', $1)`, [CONSENT])
})
afterEach(() => delete process.env.KIT_WEBHOOK_SECRET)

// The shape Kit actually delivered for an unsubscribe; note the state is still "active".
const delivery = (email = 'Ada@Example.com') =>
  JSON.stringify({
    subscriber: { id: 4424838085, first_name: 'Ada', email_address: email, state: 'active', fields: {} },
  })

function deliver(event: string, { token = SECRET, body = delivery() } = {}): Promise<Response> {
  const url = new URL('http://localhost/api/kit-webhook')
  url.searchParams.set('event', event)
  if (token) url.searchParams.set('token', token)
  return POST(new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }))
}

async function optedOutAt(): Promise<Date | null> {
  return (await db.query<{ at: Date | null }>(`SELECT email_opted_out_at AS at FROM contacts`)).rows[0].at
}

test('an unsubscribe opts the contact out even though Kit reports the state as active', async () => {
  const before = Date.now()
  assert.equal((await deliver('unsubscribe')).status, 200)
  const at = await optedOutAt()
  assert.ok(at && at.getTime() >= before - 1000, 'opted out at delivery time')
})

test('a bounce and a spam complaint also opt the contact out', async () => {
  for (const event of ['bounce', 'complain']) {
    await db.exec('UPDATE contacts SET email_opted_out_at = NULL')
    assert.equal((await deliver(event)).status, 200)
    assert.notEqual(await optedOutAt(), null, event)
  }
})

test('a wrong or missing token is rejected with 401 and changes nothing', async () => {
  assert.equal((await deliver('unsubscribe', { token: 'wrong' })).status, 401)
  assert.equal((await deliver('unsubscribe', { token: '' })).status, 401)
  assert.equal(await optedOutAt(), null)
})

test('an event that is not an opt-out returns 200 and writes nothing', async () => {
  assert.equal((await deliver('subscriber_activate')).status, 200)
  assert.equal((await deliver('')).status, 200)
  assert.equal(await optedOutAt(), null)
})

test('a body without a valid email is rejected with 400', async () => {
  assert.equal((await deliver('unsubscribe', { body: '{"subscriber":{}}' })).status, 400)
  assert.equal((await deliver('unsubscribe', { body: 'not json' })).status, 400)
  assert.equal(await optedOutAt(), null)
})

test('a retried delivery keeps the first opt-out timestamp', async () => {
  assert.equal((await deliver('unsubscribe')).status, 200)
  const first = await optedOutAt()
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal((await deliver('unsubscribe')).status, 200)
  assert.deepEqual(await optedOutAt(), first)
})

test('without a webhook secret every delivery is refused so Kit retries', async () => {
  delete process.env.KIT_WEBHOOK_SECRET
  assert.equal((await deliver('unsubscribe')).status, 503)
  assert.equal(await optedOutAt(), null)
})
