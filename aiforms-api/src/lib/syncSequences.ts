import { sql } from './db'

// Rows imported with explicit ids leave SERIAL sequences behind MAX(id),
// which makes new inserts fail with "duplicate key ... _pkey".
const SYNCS: Record<string, () => Promise<unknown>> = {
  users: () => sql`SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 0) + 1, false)`,
  assessment_types: () => sql`SELECT setval(pg_get_serial_sequence('assessment_types', 'id'), COALESCE((SELECT MAX(id) FROM assessment_types), 0) + 1, false)`,
  categories: () => sql`SELECT setval(pg_get_serial_sequence('categories', 'id'), COALESCE((SELECT MAX(id) FROM categories), 0) + 1, false)`,
  questions: () => sql`SELECT setval(pg_get_serial_sequence('questions', 'id'), COALESCE((SELECT MAX(id) FROM questions), 0) + 1, false)`,
  assessments: () => sql`SELECT setval(pg_get_serial_sequence('assessments', 'id'), COALESCE((SELECT MAX(id) FROM assessments), 0) + 1, false)`,
  assessment_answers: () => sql`SELECT setval(pg_get_serial_sequence('assessment_answers', 'id'), COALESCE((SELECT MAX(id) FROM assessment_answers), 0) + 1, false)`,
  user_passkeys: () => sql`SELECT setval(pg_get_serial_sequence('user_passkeys', 'id'), COALESCE((SELECT MAX(id) FROM user_passkeys), 0) + 1, false)`,
}

export async function syncSequences(): Promise<void> {
  for (const [table, run] of Object.entries(SYNCS)) {
    try {
      await run()
    } catch (err) {
      console.warn(`Sequence sync skipped for ${table}:`, (err as Error).message)
    }
  }
  console.log('ID sequences synced')
}
