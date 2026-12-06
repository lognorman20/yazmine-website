// Usage: KIT_API_KEY=... node scripts/kit-register-webhook.mjs https://<host>/api/kit-webhook
// Prints the signing secret once; store it with `vercel env add KIT_WEBHOOK_SECRET`.
const url = process.argv[2]
const apiKey = process.env.KIT_API_KEY
if (!url || !apiKey) {
  console.error('usage: KIT_API_KEY=... node scripts/kit-register-webhook.mjs <https url>')
  process.exit(1)
}

const response = await fetch('https://api.kit.com/v4/webhook_endpoints', {
  method: 'POST',
  headers: { 'X-Kit-Api-Key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({
    url,
    name: 'lusciousbyyazmine opt-outs',
    events: ['subscriber.unsubscribed', 'subscriber.bounced', 'subscriber.complained'],
  }),
})
const body = await response.json().catch(() => ({}))
if (!response.ok) {
  console.error(`Kit returned ${response.status}: ${JSON.stringify(body)}`)
  process.exit(1)
}
const { id, secret, events } = body.webhook_endpoint
console.log(`webhook endpoint ${id} registered for ${events.join(', ')}`)
console.log(`KIT_WEBHOOK_SECRET=${secret}`)
