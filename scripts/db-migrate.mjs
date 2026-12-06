// Applies db/schema.sql to DATABASE_URL. Every statement is IF NOT EXISTS, so it is safe to rerun.
// Usage: node --env-file=.env.local scripts/db-migrate.mjs
import { readFile } from 'node:fs/promises'
import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is not set')
  process.exit(1)
}

const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')
// The HTTP driver runs one statement per query.
const statements = schema
  .split(/;\s*$/m)
  .map((statement) => statement.trim())
  .filter((statement) => statement.replace(/--.*$/gm, '').trim() !== '')

const sql = neon(url)
for (const statement of statements) await sql.query(statement)
console.log('schema applied')
