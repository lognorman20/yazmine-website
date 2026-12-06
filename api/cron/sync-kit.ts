import { createHash, timingSafeEqual } from 'node:crypto'
import { kitPending } from '../_contacts.ts'
import { json, serverError } from '../_google.ts'
import { isKitConfigured, syncToKit } from '../_kit.ts'

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest()
}

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. */
function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return timingSafeEqual(digest(request.headers.get('authorization') ?? ''), digest(`Bearer ${secret}`))
}

/** Daily repair: pushes every contact whose latest signup has not reached Kit. */
export async function GET(request: Request): Promise<Response> {
  if (!isAuthorized(request)) return json(401, { error: 'unauthorized' })
  if (!isKitConfigured()) return json(503, { error: 'kit_not_configured' })

  try {
    const pending = await kitPending()
    let synced = 0
    // One at a time keeps us well under Kit's per-key rate limit.
    for (const contact of pending) if (await syncToKit(contact)) synced++
    return json(200, { pending: pending.length, synced })
  } catch (error) {
    return serverError(error)
  }
}
