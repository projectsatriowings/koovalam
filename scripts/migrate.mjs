import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPool } from '../api/db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

function loadEnv() {
  const envPath = path.join(rootDir, '.env')
  if (!fs.existsSync(envPath)) return
  const content = fs.readFileSync(envPath, 'utf8')
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '')
    if (key && !(key in process.env)) {
      process.env[key] = val
    }
  }
}

async function run() {
  loadEnv()
  const migrationsDir = path.join(rootDir, 'migrations')
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  const pool = getPool()
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    for (const file of files) {
      const existing = await pool.query(
        'SELECT 1 FROM _migrations WHERE filename = $1',
        [file]
      )
      if (existing.rowCount > 0) {
        console.log(`[Migrate] Skipping already applied: ${file}`)
        continue
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
      console.log(`[Migrate] Applying: ${file}`)
      await pool.query('BEGIN')
      try {
        await pool.query(sql)
        await pool.query('INSERT INTO _migrations (filename) VALUES ($1)', [file])
        await pool.query('COMMIT')
        console.log(`[Migrate] Applied: ${file}`)
      } catch (err) {
        await pool.query('ROLLBACK')
        throw err
      }
    }
    console.log('[Migrate] All migrations up to date.')
  } finally {
    await pool.end()
  }
}

run().catch((err) => {
  console.error('[Migrate Error]', err.message)
  process.exit(1)
})
