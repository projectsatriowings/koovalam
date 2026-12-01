import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPool } from '../api/db.js'
import { hashPassword } from '../api/auth.js'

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
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || '').trim().toLowerCase()
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || ''
  const name = (process.env.ADMIN_BOOTSTRAP_NAME || 'Koovalam Admin').trim()

  if (!email || !password) {
    console.error(
      '[Seed Admin] ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD must be set in .env'
    )
    process.exit(1)
  }

  if (password.length < 8) {
    console.error('[Seed Admin] ADMIN_BOOTSTRAP_PASSWORD must be at least 8 characters')
    process.exit(1)
  }

  const pool = getPool()
  try {
    const passwordHash = hashPassword(password)
    const existing = await pool.query(
      'SELECT id FROM admin_users WHERE email = $1',
      [email]
    )

    if (existing.rowCount > 0) {
      await pool.query(
        'UPDATE admin_users SET name = $1, password_hash = $2, is_active = TRUE, updated_at = NOW() WHERE email = $3',
        [name, passwordHash, email]
      )
      console.log(`[Seed Admin] Updated existing admin user: ${email}`)
    } else {
      await pool.query(
        'INSERT INTO admin_users (name, email, password_hash, role, is_active) VALUES ($1, $2, $3, $4, TRUE)',
        [name, email, passwordHash, 'admin']
      )
      console.log(`[Seed Admin] Created admin user: ${email}`)
    }
  } finally {
    await pool.end()
  }
}

run().catch((err) => {
  console.error('[Seed Admin Error]', err.message)
  process.exit(1)
})
