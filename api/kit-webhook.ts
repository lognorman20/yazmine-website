import { markEmailOptOut } from './_contacts.ts'
import { json, serverError } from './_google.ts'
import { fetchKitSubscriber, isKitConfigured, isOptedOutState } from './_kit.ts'

// Kit's API-key webhooks are unsigned, so the body is only a hint. The subscriber's state is read back from
// Kit with our own key; a forged request can only trigger a lookup.
export async function POST(request: Request): Promise<Response> {
  if (!isKitConfigured()) return json(503, { error: 'kit_not_configured' })

  const body = (await request.json().catch(() => null)) as { subscriber?: { id?: unknown } } | null
  const id = body?.subscriber?.id
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) return json(400, { error: 'invalid_body' })

  try {
    const subscriber = await fetchKitSubscriber(id)
    if (!subscriber) return json(200, { ok: true })
    // Kit can deliver before the unsubscribe is visible through its API; a 503 makes Kit retry.
    if (!isOptedOutState(subscriber.state)) return json(503, { error: 'still_active' })
    // markEmailOptOut keeps the first timestamp, so retries change nothing.
    await markEmailOptOut(subscriber.email, new Date())
  } catch (error) {
    return serverError(error)
  }
  return json(200, { ok: true })
}
