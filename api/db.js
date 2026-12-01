import pg from 'pg'

const { Pool } = pg

let pool = null

export function getPool() {
  if (pool) return pool

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  const isLocal =
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1')

  pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  })

  pool.on('error', (err) => {
    console.error('[DB Pool Error]', err.message)
  })

  return pool
}

export async function query(text, params = []) {
  const p = getPool()
  return p.query(text, params)
}
