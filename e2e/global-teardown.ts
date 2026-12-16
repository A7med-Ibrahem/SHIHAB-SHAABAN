import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

/** Removes only the contact rows created by the E2E run. */
export default function globalTeardown(): void {
  const file = fileURLToPath(new URL('./created-message-ids.txt', import.meta.url))
  if (!fs.existsSync(file)) return

  const ids = fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))

  for (const id of ids) {
    try {
      execFileSync(
        'sqlcmd',
        [
          '-S',
          '(localdb)\\MSSQLLocalDB',
          '-d',
          'ShihabShaabanDb',
          '-Q',
          `DELETE FROM ContactMessages WHERE Id = '${id}'`,
        ],
        { stdio: 'ignore' },
      )
    } catch {
      // Best-effort cleanup: the dev database is disposable; never fail the run here.
    }
  }

  fs.unlinkSync(file)
}
