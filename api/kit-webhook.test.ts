import assert from 'node:assert/strict'
import { after, before, beforeEach, test, type TestContext } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { openTestDb } from './_testDb.ts'
import { POST } from './kit-webhook.ts'

const CONSENT = new Date('2026-12-01T10:00:00Z')
const KIT_ID = 4424838085

let db: PGlite
let close: () => Promise<void>

before(async () => ({ db, close } = await openTestDb()))
after(() => close())
beforeEach(async () => {
  await db.exec('TRUNCATE contacts')
  await db.query(`INSERT INTO contacts (email, email_consent_at) VALUES ('ada@example.com', $1)`, [CONSENT])
})

/** Kit answers GET /subscribers/:id with this state, or 404 for any other id. Returns the ids looked up. */
function stubKitLookup(t: TestContext, state: string, email = 'Ada@Example.com'): number[] {
  const lookups: number[] = []
  process.env.KIT_API_KEY = 'kit_test_key'
  t.after(() => delete process.env.KIT_API_KEY)
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : input)
    const id = Number(url.pathname.split('/').at(-1))
    lookups.push(id)
    if (id !== KIT_ID) return new Response('{"errors":["Not Found"]}', { status: 404 })
    return Response.json({ subscriber: { id, email_address: email, state } })
  })
  return lookups
}

// The shape Kit delivered for a real unsubscribe; the state in the body is stale and must be ignored.
const delivery = (id: unknown = KIT_ID, email = 'mallory@example.com') =>
  JSON.stringify({ subscriber: { id, first_name: 'Ada', email_address: email, state: 'active', fields: {} } })

function deliver(body = delivery()): Promise<Response> {
  return POST(new Request('http://localhost/api/kit-webhook', { method: 'POST', body }))
}

async function optedOutAt(): Promise<Date | null> {
  return (await db.query<{ at: Date | null }>(`SELECT email_opted_out_at AS at FROM contacts`)).rows[0].at
}

test('a delivery opts out the email Kit reports when Kit says the subscriber is cancelled', async (t) => {
  const lookups = stubKitLookup(t, 'cancelled')
  assert.equal((await deliver()).status, 200)
  assert.deepEqual(lookups, [KIT_ID])
  assert.notEqual(await optedOutAt(), null)
})

test('bounced and complained states also opt the contact out', async (t) => {
  for (const state of ['bounced', 'complained']) {
    await db.exec('UPDATE contacts SET email_opted_out_at = NULL')
    t.mock.restoreAll()
    stubKitLookup(t, state)
    assert.equal((await deliver()).status, 200)
    assert.notEqual(await optedOutAt(), null, state)
  }
})

test('a forged delivery for an active subscriber changes nothing and asks Kit to retry', async (t) => {
  stubKitLookup(t, 'active')
  assert.equal((await deliver()).status, 503)
  assert.equal(await optedOutAt(), null)
})

test('a delivery for an id Kit does not know returns 200 and changes nothing', async (t) => {
  stubKitLookup(t, 'cancelled')
  assert.equal((await deliver(delivery(999))).status, 200)
  assert.equal(await optedOutAt(), null)
})

test('a body without a numeric subscriber id is rejected with 400 before calling Kit', async (t) => {
  const lookups = stubKitLookup(t, 'cancelled')
  assert.equal((await deliver(delivery('4424838085'))).status, 400)
  assert.equal((await deliver('not json')).status, 400)
  assert.deepEqual(lookups, [])
})

test('a retried delivery keeps the first opt-out timestamp', async (t) => {
  stubKitLookup(t, 'cancelled')
  assert.equal((await deliver()).status, 200)
  const first = await optedOutAt()
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal((await deliver()).status, 200)
  assert.deepEqual(await optedOutAt(), first)
})

test('without a Kit key every delivery is refused so Kit retries', async () => {
  delete process.env.KIT_API_KEY
  assert.equal((await deliver()).status, 503)
  assert.equal(await optedOutAt(), null)
})
