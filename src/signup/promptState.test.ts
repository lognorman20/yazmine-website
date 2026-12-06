import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PROMPT_STORAGE_KEY, createPromptStore, shouldPrompt, type KeyValueStore } from './promptState.ts'

const DAY = 24 * 60 * 60 * 1000
const NOW = Date.UTC(2026, 11, 6)

function memoryStorage(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial }
  return { data, getItem: (key) => data[key] ?? null, setItem: (key, value) => void (data[key] = value) }
}

function promptsWith(stored: Record<string, string>): boolean {
  return shouldPrompt(createPromptStore(() => memoryStorage(stored)).read(), NOW)
}

test('a visitor with no stored state is prompted', () => {
  assert.equal(promptsWith({}), true)
})

test('a visitor who joined is never prompted again', () => {
  assert.equal(promptsWith({ [PROMPT_STORAGE_KEY]: JSON.stringify({ status: 'joined', at: NOW - 400 * DAY }) }), false)
})

test('a dismissal hides the prompt for 30 days', () => {
  const dismissed = (daysAgo: number) => ({ [PROMPT_STORAGE_KEY]: JSON.stringify({ status: 'dismissed', at: NOW - daysAgo * DAY }) })
  assert.equal(promptsWith(dismissed(29)), false)
  assert.equal(promptsWith(dismissed(31)), true)
})

test('corrupt or unknown stored state prompts', () => {
  for (const raw of ['{not json', '"joined"', 'null', JSON.stringify({ status: 'joined' }), JSON.stringify({ status: 'other', at: NOW })]) {
    assert.equal(promptsWith({ [PROMPT_STORAGE_KEY]: raw }), true, raw)
  }
})

test('writes persist to storage under lby.signup', () => {
  const storage = memoryStorage()
  createPromptStore(() => storage).write({ status: 'dismissed', at: NOW })
  assert.deepEqual(JSON.parse(storage.data[PROMPT_STORAGE_KEY]), { status: 'dismissed', at: NOW })
  assert.equal(shouldPrompt(createPromptStore(() => storage).read(), NOW + DAY), false)
})

test('when storage throws, the state falls back to memory for the session', () => {
  const store = createPromptStore(() => {
    throw new DOMException('The operation is insecure.', 'SecurityError')
  })
  assert.deepEqual(store.read(), { status: 'unseen' })
  store.write({ status: 'dismissed', at: NOW })
  assert.equal(shouldPrompt(store.read(), NOW), false)
})
