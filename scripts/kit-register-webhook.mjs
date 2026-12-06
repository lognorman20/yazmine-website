// Usage: KIT_API_KEY=... node scripts/kit-register-webhook.mjs https://<host>/api/kit-webhook
// Registers one Kit webhook per opt-out event. The handler re-reads each subscriber from Kit, so the URL holds no secret.
const EVENTS = ['subscriber.subscriber_unsubscribe', 'subscriber.subscriber_bounce', 'subscriber.subscriber_complain']

const target = process.argv[2]
const apiKey = process.env.KIT_API_KEY
if (!target || !apiKey) {
  console.error('usage: KIT_API_KEY=... node scripts/kit-register-webhook.mjs <https url>')
  process.exit(1)
}

for (const name of EVENTS) {
  const response = await fetch('https://api.kit.com/v4/webhooks', {
    method: 'POST',
    headers: { 'X-Kit-Api-Key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ target_url: target, event: { name } }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    console.error(`Kit returned ${response.status} for ${name}: ${JSON.stringify(body)}`)
    process.exit(1)
  }
  console.log(`webhook ${body.webhook.id} registered for ${name} -> ${target}`)
}
