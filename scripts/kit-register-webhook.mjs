// Usage: KIT_API_KEY=... node scripts/kit-register-webhook.mjs https://<host>/api/kit-webhook
// Registers one Kit webhook per opt-out event, each URL carrying the event name and a fresh shared token.
// Prints the token once; store it with `vercel env add KIT_WEBHOOK_SECRET`.
import { randomBytes } from 'node:crypto'

const EVENTS = { unsubscribe: 'subscriber.subscriber_unsubscribe', bounce: 'subscriber.subscriber_bounce', complain: 'subscriber.subscriber_complain' }

const base = process.argv[2]
const apiKey = process.env.KIT_API_KEY
if (!base || !apiKey) {
  console.error('usage: KIT_API_KEY=... node scripts/kit-register-webhook.mjs <https url>')
  process.exit(1)
}

const token = randomBytes(32).toString('hex')
for (const [event, name] of Object.entries(EVENTS)) {
  const target = new URL(base)
  target.searchParams.set('event', event)
  target.searchParams.set('token', token)
  const response = await fetch('https://api.kit.com/v4/webhooks', {
    method: 'POST',
    headers: { 'X-Kit-Api-Key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ target_url: target.href, event: { name } }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    console.error(`Kit returned ${response.status} for ${name}: ${JSON.stringify(body)}`)
    process.exit(1)
  }
  console.log(`webhook ${body.webhook.id} registered for ${name}`)
}
console.log(`KIT_WEBHOOK_SECRET=${token}`)
