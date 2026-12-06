export type PromptState = { status: 'unseen' } | { status: 'dismissed'; at: number } | { status: 'joined'; at: number }

export const PROMPT_STORAGE_KEY = 'lby.signup'
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000
const UNSEEN: PromptState = { status: 'unseen' }

export function shouldPrompt(state: PromptState, now: number): boolean {
  switch (state.status) {
    case 'unseen':
      return true
    case 'joined':
      return false
    case 'dismissed':
      return now - state.at >= DISMISS_MS
  }
}

export function parsePromptState(raw: string | null): PromptState {
  if (raw === null) return UNSEEN
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return UNSEEN
    const { status, at } = value as { status?: unknown; at?: unknown }
    if ((status === 'dismissed' || status === 'joined') && typeof at === 'number' && Number.isFinite(at)) {
      return { status, at }
    }
    return UNSEEN
  } catch {
    return UNSEEN
  }
}

export type KeyValueStore = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

/**
 * Reads and writes the prompt state. `storage` is a getter because merely touching `localStorage` throws when the
 * browser blocks storage; the state then lives in memory for the rest of the page session.
 */
export function createPromptStore(storage: () => KeyValueStore) {
  let memory: PromptState | null = null
  return {
    read(): PromptState {
      if (memory) return memory
      try {
        return parsePromptState(storage().getItem(PROMPT_STORAGE_KEY))
      } catch {
        return UNSEEN
      }
    },
    write(state: PromptState): void {
      memory = state
      try {
        storage().setItem(PROMPT_STORAGE_KEY, JSON.stringify(state))
      } catch {
        // Memory already holds it for this session.
      }
    },
  }
}
