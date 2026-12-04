import { query } from './db.js'
import {
  verifyPassword,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getAdminFromRequest,
  checkLoginRateLimit,
  recordFailedLoginAttempt,
  resetLoginRateLimit,
} from './auth.js'
import { sendJson, parseJsonBody, getClientIp } from './http-utils.js'

export async function handleAdminAuth(req, res, pathname) {
  // POST /api/admin/auth/login
  if (pathname === '/api/admin/auth/login') {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }

    try {
      const body = await parseJsonBody(req)
      const email = String(body.email || '').trim().toLowerCase()
      const password = String(body.password || '')

      if (!email || !password) {
        return sendJson(res, 400, { success: false, error: 'Email and password are required' })
      }

      const ip = getClientIp(req)
      const rateKey = `${ip}:${email}`
      const rate = checkLoginRateLimit(rateKey)
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSec))
        return sendJson(res, 429, {
          success: false,
          error: `Too many login attempts. Please try again in ${Math.ceil(rate.retryAfterSec / 60)} minutes.`,
        })
      }

      const result = await query(
        'SELECT id, name, email, password_hash, role, is_active FROM admin_users WHERE email = $1 LIMIT 1',
        [email]
      )
      const user = result.rows[0]

      if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
        recordFailedLoginAttempt(rateKey)
        return sendJson(res, 401, { success: false, error: 'Invalid email or password' })
      }

      resetLoginRateLimit(rateKey)
      await query('UPDATE admin_users SET last_login_at = NOW() WHERE id = $1', [user.id])

      const token = signSessionToken({
        id: user.id,
        email: user.email,
        role: user.role,
      })
      setSessionCookie(res, token)

      return sendJson(res, 200, {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      })
    } catch (err) {
      console.error('[Admin Login Error]', err.message)
      return sendJson(res, 500, { success: false, error: 'Login failed' })
    }
  }

  // POST /api/admin/auth/logout
  if (pathname === '/api/admin/auth/logout') {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }
    clearSessionCookie(res)
    return sendJson(res, 200, { success: true })
  }

  // GET /api/admin/auth/me
  if (pathname === '/api/admin/auth/me') {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }
    const session = getAdminFromRequest(req)
    if (!session || !session.id) {
      return sendJson(res, 200, { success: false, authenticated: false, user: null })
    }
    try {
      const result = await query(
        'SELECT id, name, email, role, is_active FROM admin_users WHERE id = $1 LIMIT 1',
        [session.id]
      )
      const admin = result.rows[0]
      if (!admin || !admin.is_active) {
        clearSessionCookie(res)
        return sendJson(res, 200, { success: false, authenticated: false, user: null })
      }
      return sendJson(res, 200, {
        success: true,
        authenticated: true,
        user: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      })
    } catch (err) {
      console.error('[Auth Me Error]', err.message)
      return sendJson(res, 500, { success: false, error: 'Authentication check failed' })
    }
  }

  return sendJson(res, 404, { success: false, error: 'Not Found' })
}
