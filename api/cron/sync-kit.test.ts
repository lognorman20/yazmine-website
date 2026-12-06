import assert from 'node:assert/strict'
import { after, afterEach, before, beforeEach, test } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { stubKit } from '../_kitStub.ts'
import { openTestDb } from '../_testDb.ts'
import { GET } from './sync-kit.ts'

let db: PGlite
let close: () => Promise<void>

before(async () => ({ db, close } = await openTestDb()))
after(() => close())
beforeEach(async () => {
  process.env.CRON_SECRET = 'cron_test_secret'
  await db.exec('TRUNCATE contacts')
  await db.exec(`
    INSERT INTO contacts (email, phone, email_consent_at, kit_sync_pending, sms_consent_at) VALUES
      ('ada@example.com', '+12125550142', now(), true, now()),
      ('grace@example.com', NULL, now(), true, NULL),
      ('katherine@example.com', NULL, now(), true, NULL),
      ('done@example.com', NULL, now(), false, NULL)`)
})
afterEach(() => delete process.env.CRON_SECRET)

function run(authorization?: string): Promise<Response> {
  return GET(new Request('http://localhost/api/cron/sync-kit', { headers: authorization ? { Authorization: authorization } : {} }))
}

async function pendingEmails(): Promise<string[]> {
  return (await db.query<{ email: string }>('SELECT email FROM contacts WHERE kit_sync_pending ORDER BY email')).rows.map((r) => r.email)
}

test('a request without the cron bearer token is rejected and syncs nothing', async (t) => {
  const calls = stubKit(t)
  assert.equal((await run()).status, 401)
  assert.equal((await run('Bearer wrong')).status, 401)
  assert.equal((await run('cron_test_secret')).status, 401)
  assert.equal(calls.length, 0)
  assert.equal((await pendingEmails()).length, 3)
})

test('the cron pushes every pending contact to Kit and clears its flag', async (t) => {
  process.env.VERCEL_ENV = 'production'
  t.after(() => delete process.env.VERCEL_ENV)
  const calls = stubKit(t)
  const response = await run('Bearer cron_test_secret')

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { pending: 3, synced: 3 })
  assert.deepEqual(
    calls.map((c) => [c.body.email_address, (c.body.fields as Record<string, string>).sms_opt_in]).sort(),
    [
      ['ada@example.com', 'yes'],
      ['grace@example.com', 'no'],
      ['katherine@example.com', 'no'],
    ],
  )
  assert.deepEqual(await pendingEmails(), [])
  const ids = (await db.query<{ id: string }>('SELECT kit_subscriber_id::text AS id FROM contacts WHERE kit_subscriber_id IS NOT NULL')).rows
  assert.equal(ids.length, 3)
})

test('contacts Kit rejects stay pending for the next run', async (t) => {
  stubKit(t, 503)
  t.mock.method(console, 'error', () => {})
  const response = await run('Bearer cron_test_secret')
  assert.deepEqual(await response.json(), { pending: 3, synced: 0 })
  assert.equal((await pendingEmails()).length, 3)
})
