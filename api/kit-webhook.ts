import { createHmac, timingSafeEqual } from 'node:crypto'
import { parseEmail, type Email } from '../src/signup/signup.ts'
import { markEmailOptOut } from './_contacts.ts'
import { json, serverError } from './_google.ts'

// Kit states that mean "stop emailing"; keyed on state so it works whatever the event is named.
const OPT_OUT_STATES = new Set(['cancelled', 'bounced', 'complained'])
const SIGNATURE_TOLERANCE_SECONDS = 300

/**
 * X-Kit-Signature is `t=<unix seconds>,v1=<hex>[,v1=<hex>]`, each v1 an HMAC-SHA256 of `${t}.${rawBody}`.
 * During a secret rotation Kit sends one v1 per valid secret, so any match passes.
 * https://developers.kit.com/webhooks/verifying-signatures.md
 */
function hasValidSignature(header: string | null, rawBody: Buffer, secret: string, nowSeconds: number): boolean {
  const parts = (header ?? '').split(',').map((part) => part.trim())
  const timestamp = parts.find((part) => part.startsWith('t='))?.slice(2)
  if (!timestamp || !/^\d+$/.test(timestamp)) return false
  if (Math.abs(nowSeconds - Number(timestamp)) > SIGNATURE_TOLERANCE_SECONDS) return false

  const expected = createHmac('sha256', secret).update(`${timestamp}.`).update(rawBody).digest()
  return parts
    .filter((part) => part.startsWith('v1='))
    .some((part) => {
      const candidate = Buffer.from(part.slice(3), 'hex')
      return candidate.length === expected.length && timingSafeEqual(candidate, expected)
    })
}

type OptOut = { email: Email; at: Date }

function optOuts(body: unknown, now: Date): OptOut[] | null {
  if (typeof body !== 'object' || body === null || !Array.isArray((body as { events?: unknown }).events)) return null
  const found: OptOut[] = []
  for (const event of (body as { events: unknown[] }).events) {
    const { created, data } = (event ?? {}) as { created?: unknown; data?: { subscriber?: { state?: unknown; email_address?: unknown } } }
    const subscriber = data?.subscriber
    if (typeof subscriber?.state !== 'string' || !OPT_OUT_STATES.has(subscriber.state)) continue
    const email = parseEmail(subscriber.email_address)
    if (!email) continue
    const at = typeof created === 'string' ? new Date(created) : now
    found.push({ email, at: Number.isNaN(at.getTime()) ? now : at })
  }
  return found
}

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.KIT_WEBHOOK_SECRET
  if (!secret) {
    console.error('KIT_WEBHOOK_SECRET is not set; Kit will retry this delivery')
    return json(503, { error: 'webhook_not_configured' })
  }

  const rawBody = Buffer.from(await request.arrayBuffer())
  const now = new Date()
  if (!hasValidSignature(request.headers.get('x-kit-signature'), rawBody, secret, Math.floor(now.getTime() / 1000))) {
    return json(401, { error: 'invalid_signature' })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody.toString('utf8'))
  } catch {
    return json(400, { error: 'invalid_json' })
  }
  const events = optOuts(body, now)
  if (!events) return json(400, { error: 'invalid_envelope' })

  try {
    // markEmailOptOut keeps the first timestamp, so a retried or re-emitted event changes nothing.
    for (const { email, at } of events) await markEmailOptOut(email, at)
  } catch (error) {
    return serverError(error)
  }
  return json(200, { ok: true })
}
