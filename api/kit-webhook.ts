import { parseEmail } from '../src/signup/signup.ts'
import { markEmailOptOut } from './_contacts.ts'
import { json, serverError } from './_google.ts'
import { secretMatches } from './_secret.ts'

// Kit's API-key webhooks are unsigned, carry one event type each, and report the subscriber's state from before
// the event. So scripts/kit-register-webhook.mjs puts the event name and a shared secret in each target URL.
const OPT_OUT_EVENTS = new Set(['unsubscribe', 'bounce', 'complain'])

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.KIT_WEBHOOK_SECRET
  if (!secret) {
    console.error('KIT_WEBHOOK_SECRET is not set; Kit will retry this delivery')
    return json(503, { error: 'webhook_not_configured' })
  }

  const params = new URL(request.url).searchParams
  if (!secretMatches(params.get('token'), secret)) return json(401, { error: 'invalid_token' })
  if (!OPT_OUT_EVENTS.has(params.get('event') ?? '')) return json(200, { ok: true })

  const body = (await request.json().catch(() => null)) as { subscriber?: { email_address?: unknown } } | null
  const email = parseEmail(body?.subscriber?.email_address)
  if (!email) return json(400, { error: 'invalid_body' })

  try {
    // markEmailOptOut keeps the first timestamp, so Kit's retries change nothing.
    await markEmailOptOut(email, new Date())
  } catch (error) {
    return serverError(error)
  }
  return json(200, { ok: true })
}
