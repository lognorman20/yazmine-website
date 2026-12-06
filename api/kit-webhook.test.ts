import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { after, afterEach, before, beforeEach, test } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { openTestDb } from './_testDb.ts'
import { POST } from './kit-webhook.ts'

const SECRET = 'whsec_test_secret'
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

function delivery(type: string, state: string, created = '2026-12-05T14:32:10Z', email = 'Ada@Example.com'): string {
  return JSON.stringify({
    delivery_id: 123456,
    events: [
      {
        id: '9c2e1f3a-6b7d-4e8f-a1b2-c3d4e5f60718',
        type,
        created,
        data: { subscriber: { id: 987654, first_name: 'Ada', email_address: email, state, fields: {} } },
      },
    ],
  })
}

function sign(body: string, secret = SECRET, t = Math.floor(Date.now() / 1000)): string {
  return `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`
}

function deliver(body: string, signature = sign(body)): Promise<Response> {
  return POST(
    new Request('http://localhost/api/kit-webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Kit-Signature': signature },
      body,
    }),
  )
}

async function optedOutAt(): Promise<Date | null> {
  return (await db.query<{ at: Date | null }>(`SELECT email_opted_out_at AS at FROM contacts`)).rows[0].at
}

test('a signed unsubscribe opts the contact out at the event time', async () => {
  const response = await deliver(delivery('subscriber.unsubscribed', 'cancelled'))
  assert.equal(response.status, 200)
  assert.deepEqual(await optedOutAt(), new Date('2026-12-05T14:32:10Z'))
})

test('a bounce and a spam complaint also opt the contact out', async () => {
  for (const [type, state] of [
    ['subscriber.bounced', 'bounced'],
    ['subscriber.complained', 'complained'],
  ]) {
    await db.exec('UPDATE contacts SET email_opted_out_at = NULL')
    assert.equal((await deliver(delivery(type, state))).status, 200)
    assert.notEqual(await optedOutAt(), null, type)
  }
})

test('a body changed after signing is rejected with 401 and changes nothing', async () => {
  const body = delivery('subscriber.unsubscribed', 'cancelled')
  const tampered = body.replace('Ada@Example.com', 'Ada@Example.org')
  assert.equal((await deliver(tampered, sign(body))).status, 401)
  assert.equal((await deliver(body, sign(body, 'whsec_wrong'))).status, 401)
  assert.equal((await deliver(body, '')).status, 401)
  assert.equal(await optedOutAt(), null)
})

test('a signature older than five minutes is rejected', async () => {
  const body = delivery('subscriber.unsubscribed', 'cancelled')
  assert.equal((await deliver(body, sign(body, SECRET, Math.floor(Date.now() / 1000) - 301))).status, 401)
  assert.equal(await optedOutAt(), null)
})

test('during a secret rotation any matching v1 passes', async () => {
  const body = delivery('subscriber.unsubscribed', 'cancelled')
  const t = Math.floor(Date.now() / 1000)
  const header = `t=${t},v1=${'0'.repeat(64)},${sign(body, SECRET, t).split(',')[1]}`
  assert.equal((await deliver(body, header)).status, 200)
  assert.notEqual(await optedOutAt(), null)
})

test('an event Kit adds later, or an active state, returns 200 and writes nothing', async () => {
  assert.equal((await deliver(delivery('subscriber.tag_added', 'active'))).status, 200)
  assert.equal((await deliver(delivery('subscriber.something_new', 'active'))).status, 200)
  assert.equal(await optedOutAt(), null)
})

test('the same delivery twice keeps the first opt-out timestamp', async () => {
  const first = delivery('subscriber.unsubscribed', 'cancelled', '2026-12-05T14:32:10Z')
  assert.equal((await deliver(first)).status, 200)
  assert.equal((await deliver(first)).status, 200)
  assert.equal((await deliver(delivery('subscriber.unsubscribed', 'cancelled', '2026-12-06T09:00:00Z'))).status, 200)
  assert.deepEqual(await optedOutAt(), new Date('2026-12-05T14:32:10Z'))
})

test('without a webhook secret every delivery is refused so Kit retries', async () => {
  delete process.env.KIT_WEBHOOK_SECRET
  const body = delivery('subscriber.unsubscribed', 'cancelled')
  assert.equal((await deliver(body)).status, 503)
  assert.equal(await optedOutAt(), null)
})
