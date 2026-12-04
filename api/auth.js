import crypto from 'node:crypto'
import { query } from './db.js'

const SESSION_COOKIE_NAME = 'koovalam_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

// In-memory login rate limiter: max 10 failed attempts per 15 minutes per IP+email
const loginAttempts = new Map()
const MAX_ATTEMPTS = 10
const WINDOW_MS = 15 * 60 * 1000

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET must be set (at least 16 characters) in production')
    }
    return 'koovalam-dev-fallback-secret-change-me'
  }
  return secret
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false
  const [salt, keyHex] = storedHash.split(':')
  const keyBuf = Buffer.from(keyHex, 'hex')
  const derivedBuf = crypto.scryptSync(password, salt, 64)
  if (keyBuf.length !== derivedBuf.length) return false
  return crypto.timingSafeEqual(keyBuf, derivedBuf)
}

export function signSessionToken(payload) {
  const data = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null
  const [encoded, sig] = token.split('.')
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return payload
  } catch {
    return null
  }
}

export function parseCookies(req) {
  const header = req.headers.cookie || ''
  const cookies = {}
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) cookies[key] = decodeURIComponent(val)
  }
  return cookies
}

export function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production'
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production'
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function getAdminFromRequest(req) {
  const cookies = parseCookies(req)
  const token = cookies[SESSION_COOKIE_NAME]
  return verifySessionToken(token)
}

export async function requireAdmin(req, res) {
  const session = getAdminFromRequest(req)
  if (!session || !session.id) {
    res.statusCode = 401
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ success: false, error: 'Unauthorized' }))
    return null
  }

  // Verify user is still active in DB
  try {
    const result = await query(
      'SELECT id, name, email, role, is_active FROM admin_users WHERE id = $1 LIMIT 1',
      [session.id]
    )
    const user = result.rows[0]
    if (!user || !user.is_active) {
      clearSessionCookie(res)
      res.statusCode = 401
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ success: false, error: 'Session invalid or account disabled' }))
      return null
    }
    return user
  } catch (err) {
    console.error('[Auth DB Check Error]', err.message)
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ success: false, error: 'Authentication check failed' }))
    return null
  }
}

export function checkLoginRateLimit(key) {
  const now = Date.now()
  const entry = loginAttempts.get(key)
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    return { allowed: true }
  }
  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((WINDOW_MS - (now - entry.windowStart)) / 1000)
    return { allowed: false, retryAfterSec }
  }
  return { allowed: true }
}

export function recordFailedLoginAttempt(key) {
  const now = Date.now()
  const entry = loginAttempts.get(key)
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    loginAttempts.set(key, { count: 1, windowStart: now })
    return
  }
  entry.count += 1
}

export function resetLoginRateLimit(key) {
  loginAttempts.delete(key)
}
