import assert from 'node:assert/strict'
import type { TestContext } from 'node:test'

export type KitCall = { path: string; apiKey: string | null; body: Record<string, unknown> }

/**
 * Test-only. Sets a Kit key and replaces fetch with a stub that answers like the v4 API, or fails with
 * `failStatus`, recording each call. New subscribers get ids counting up from 4242.
 */
export function stubKit(t: TestContext, failStatus?: number): KitCall[] {
  const calls: KitCall[] = []
  let nextId = 4242
  process.env.KIT_API_KEY = 'kit_test_key'
  t.after(() => delete process.env.KIT_API_KEY)
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    assert.equal(url.host, 'api.kit.com', `unexpected request to ${url}`)
    const path = url.pathname.replace('/v4', '')
    calls.push({ path, apiKey: new Headers(init?.headers).get('X-Kit-Api-Key'), body: JSON.parse(String(init?.body)) })
    if (failStatus) return new Response('{"errors":["down"]}', { status: failStatus })
    if (path === '/subscribers') return Response.json({ subscriber: { id: nextId++ } }, { status: 201 })
    if (path === '/tags') return Response.json({ tag: { id: 77, name: 'test-signup' } })
    return Response.json({ subscriber: { id: Number(path.split('/').at(-1)) } }, { status: 201 })
  })
  return calls
}
