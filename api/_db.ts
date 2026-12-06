import { neon } from '@neondatabase/serverless'

/** Tagged-template query returning rows. Interpolated values are sent as parameters, never spliced into the SQL. */
export type Sql = <Row = Record<string, unknown>>(strings: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>

let injected: Sql | null = null
let production: Sql | null = null

function connect(): Sql {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('Missing environment variable: DATABASE_URL')
  const query = neon(url)
  return async <Row>(strings: TemplateStringsArray, ...values: unknown[]) => (await query(strings, ...values)) as Row[]
}

/** Tests swap in an in-memory Postgres; pass null to go back to DATABASE_URL. */
export function setSql(replacement: Sql | null): void {
  injected = replacement
}

export const sql: Sql = (strings, ...values) => (injected ?? (production ??= connect()))(strings, ...values)
