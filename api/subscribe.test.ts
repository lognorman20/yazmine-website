import assert from 'node:assert/strict'
import { after, before, beforeEach, test, type TestContext } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { openTestDb } from './_testDb.ts'
import { POST } from './subscribe.ts'

type KitCall = { path: string; apiKey: string | null; body: Record<string, unknown> }
type Row = { email: string; phone: string | null; kit_subscriber_id: string | null; kit_sync_pending: boolean; ip: string | null }

let db: PGlite
let close: () => Promise<void>

before(async () => ({ db, close } = await openTestDb()))
after(() => close())
beforeEach(() => db.exec('TRUNCATE contacts'))

/** Replaces Kit with a stub that answers like the v4 API, or fails with `failStatus`, and records each call. */
function stubKit(t: TestContext, failStatus?: number): KitCall[] {
  const calls: KitCall[] = []
  process.env.KIT_API_KEY = 'kit_test_key'
  t.after(() => delete process.env.KIT_API_KEY)
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    assert.equal(url.host, 'api.kit.com', `unexpected request to ${url}`)
    const path = url.pathname.replace('/v4', '')
    calls.push({ path, apiKey: new Headers(init?.headers).get('X-Kit-Api-Key'), body: JSON.parse(String(init?.body)) })
    if (failStatus) return new Response('{"errors":["down"]}', { status: failStatus })
    if (path === '/subscribers') return Response.json({ subscriber: { id: 4242 } }, { status: 201 })
    if (path === '/tags') return Response.json({ tag: { id: 77, name: 'test-signup' } })
    return Response.json({ subscriber: { id: 4242 } }, { status: 201 })
  })
  return calls
}

function subscribe(body: unknown): Promise<Response> {
  return POST(
    new Request('http://localhost/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.7, 10.0.0.1' },
      body: JSON.stringify(body),
    }),
  )
}

async function rows(): Promise<Row[]> {
  return (
    await db.query<Row>('SELECT email, phone, kit_subscriber_id::text, kit_sync_pending, host(sms_consent_ip) AS ip FROM contacts')
  ).rows
}

test('a valid signup saves the contact, mirrors phone and SMS opt-in to Kit, and tags it outside production', async (t) => {
  const calls = stubKit(t)
  const response = await subscribe({ firstName: 'Ada', email: 'ada@example.com', phone: '(212) 555-0142', smsConsent: true })

  assert.equal(response.status, 200)
  assert.deepEqual(calls, [
    {
      path: '/subscribers',
      apiKey: 'kit_test_key',
      body: { email_address: 'ada@example.com', first_name: 'Ada', fields: { phone: '+12125550142', sms_opt_in: 'yes' } },
    },
    { path: '/tags', apiKey: 'kit_test_key', body: { name: 'test-signup' } },
    { path: '/tags/77/subscribers/4242', apiKey: 'kit_test_key', body: {} },
  ])
  assert.deepEqual(await rows(), [
    { email: 'ada@example.com', phone: '+12125550142', kit_subscriber_id: '4242', kit_sync_pending: false, ip: '203.0.113.7' },
  ])
})

test('an email-only signup tells Kit there is no SMS opt-in', async (t) => {
  const calls = stubKit(t)
  await subscribe({ email: 'ada@example.com' })
  assert.deepEqual(calls[0].body.fields, { phone: '', sms_opt_in: 'no' })
})

test('production signups are not tagged as tests', async (t) => {
  process.env.VERCEL_ENV = 'production'
  t.after(() => delete process.env.VERCEL_ENV)
  const calls = stubKit(t)
  assert.equal((await subscribe({ email: 'ada@example.com' })).status, 200)
  assert.deepEqual(
    calls.map((c) => c.path),
    ['/subscribers'],
  )
})

test('a missing email returns 400 and saves nothing', async (t) => {
  const calls = stubKit(t)
  const response = await subscribe({ firstName: 'Ada', phone: '2125550142' })
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'invalid_request', field: 'email' })
  assert.deepEqual(await rows(), [])
  assert.equal(calls.length, 0)
})

test('a filled honeypot looks like success but writes no row and calls no Kit', async (t) => {
  const calls = stubKit(t)
  const response = await subscribe({ email: 'bot@example.com', website: 'http://spam.example' })
  assert.equal(response.status, 200)
  assert.deepEqual(await rows(), [])
  assert.equal(calls.length, 0)
})

test('a Kit failure still returns 200 and leaves the contact pending for the repair job', async (t) => {
  stubKit(t, 500)
  t.mock.method(console, 'error', () => {})
  const response = await subscribe({ email: 'ada@example.com' })
  assert.equal(response.status, 200)
  const [row] = await rows()
  assert.equal(row.kit_sync_pending, true)
  assert.equal(row.kit_subscriber_id, null)
})

test('without a Kit key the signup is saved and stays pending', async (t) => {
  t.mock.method(console, 'info', () => {})
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 599 }))
  assert.equal((await subscribe({ email: 'ada@example.com' })).status, 200)
  assert.equal((await rows())[0].kit_sync_pending, true)
  assert.equal(fetchMock.mock.callCount(), 0)
})
