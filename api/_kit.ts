import { parseEmail, type Email } from '../src/signup/signup.ts'
import { markKitSynced, type KitContact } from './_contacts.ts'

const KIT_API = 'https://api.kit.com/v4'
// Development, preview, and production keys all reach the one live Kit account, so test signups are tagged.
const TEST_TAG = 'test-signup'

class KitApiError extends Error {}

/** False without KIT_API_KEY; contacts then stay pending in the database and nothing is sent. */
export function isKitConfigured(): boolean {
  return Boolean(process.env.KIT_API_KEY)
}

const OPTED_OUT_STATES = new Set(['cancelled', 'bounced', 'complained'])

export function isOptedOutState(state: string): boolean {
  return OPTED_OUT_STATES.has(state)
}

async function kitRequest(label: string, path: string, init: { method: 'GET' } | { method: 'POST'; body: unknown }): Promise<Response> {
  const response = await fetch(`${KIT_API}${path}`, {
    method: init.method,
    headers: {
      'X-Kit-Api-Key': process.env.KIT_API_KEY ?? '',
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: init.method === 'POST' ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok && response.status !== 404) {
    const detail = await response.text().catch(() => '')
    throw new KitApiError(`${label} failed with ${response.status}: ${detail.slice(0, 500)}`)
  }
  return response
}

async function kitPost<T>(label: string, path: string, body: unknown): Promise<T> {
  const response = await kitRequest(label, path, { method: 'POST', body })
  if (response.status === 404) throw new KitApiError(`${label} failed with 404`)
  return (await response.json()) as T
}

/** The subscriber as Kit currently sees it, or null when Kit has no such id. */
export async function fetchKitSubscriber(id: number): Promise<{ email: Email; state: string } | null> {
  const response = await kitRequest('Get subscriber', `/subscribers/${id}`, { method: 'GET' })
  if (response.status === 404) return null
  const { subscriber } = (await response.json()) as { subscriber: { email_address: unknown; state: unknown } }
  const email = parseEmail(subscriber.email_address)
  return email && typeof subscriber.state === 'string' ? { email, state: subscriber.state } : null
}

/** Creates or updates the Kit subscriber for this contact and returns its Kit id. */
export async function upsertKitSubscriber(contact: KitContact): Promise<number> {
  const { subscriber } = await kitPost<{ subscriber: { id: number } }>('Create subscriber', '/subscribers', {
    email_address: contact.email,
    first_name: contact.firstName,
    fields: { phone: contact.phone ?? '', sms_opt_in: contact.smsOptIn ? 'yes' : 'no' },
  })
  if (process.env.VERCEL_ENV !== 'production') {
    // Kit returns the existing tag when the name is taken, so this also creates it on first use.
    const { tag } = await kitPost<{ tag: { id: number } }>('Create tag', '/tags', { name: TEST_TAG })
    await kitPost('Tag subscriber', `/tags/${tag.id}/subscribers/${subscriber.id}`, {})
  }
  return subscriber.id
}

/** Mirrors one contact to Kit. A failure is logged and leaves the contact pending for the daily repair job. */
export async function syncToKit(contact: KitContact): Promise<boolean> {
  if (!isKitConfigured()) {
    console.info(`Kit is not configured; contact ${contact.id} stays pending`)
    return false
  }
  try {
    const kitId = await upsertKitSubscriber(contact)
    await markKitSynced(contact.id, kitId, new Date())
    return true
  } catch (error) {
    console.error(`Kit sync failed for contact ${contact.id}:`, error)
    return false
  }
}
