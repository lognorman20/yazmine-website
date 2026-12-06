import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { setSql, type Sql } from './_db.ts'

/** Points api/_db.ts at a fresh in-memory Postgres with db/schema.sql applied. Test-only. */
export async function openTestDb(): Promise<{ db: PGlite; close: () => Promise<void> }> {
  const db = new PGlite()
  await db.exec(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
  const query: Sql = async <Row>(strings: TemplateStringsArray, ...values: unknown[]) =>
    (await db.sql<Row>(strings, ...values)).rows
  setSql(query)
  return {
    db,
    close: async () => {
      setSql(null)
      await db.close()
    },
  }
}
