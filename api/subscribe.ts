import { isIP } from 'node:net'
import { parseSignup } from '../src/signup/signup.ts'
import { isBot } from './_botid.ts'
import { recordSignup } from './_contacts.ts'
import { json, serverError } from './_google.ts'
import { syncToKit } from './_kit.ts'

function clientIp(request: Request): string | null {
  const first = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return first && isIP(first) ? first : null
}

export async function POST(request: Request): Promise<Response> {
  if (await isBot()) return json(403, { error: 'bot_detected' })

  const body: unknown = await request.json().catch(() => null)
  const parsed = parseSignup(body)

  switch (parsed.kind) {
    case 'spam':
      return json(200, { ok: true })
    case 'invalid':
      return json(400, { error: 'invalid_request', field: parsed.field })
    case 'ok':
      break
  }

  let contact
  try {
    contact = await recordSignup(parsed.signup, { ip: clientIp(request), at: new Date() })
  } catch (error) {
    return serverError(error)
  }
  // The signup is already saved; a Kit outage is repaired by the daily sync, so the visitor still sees success.
  await syncToKit(contact)
  return json(200, { ok: true })
}
