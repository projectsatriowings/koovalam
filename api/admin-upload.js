import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { requireAdmin } from './auth.js'
import { sendJson, parseJsonBody } from './http-utils.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

const ALLOWED_MIME = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
])

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function handleAdminUpload(req, res) {
  const admin = await requireAdmin(req, res)
  if (!admin) return

  if (req.method !== 'POST') {
    return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
  }

  try {
    // Allow up to ~7.5MB JSON to accommodate 5MB base64 image
    const body = await parseJsonBody(req, 8 * 1024 * 1024)
    const mimeType = String(body.mimeType || '').toLowerCase()
    const base64Data = String(body.data || '')

    if (!ALLOWED_MIME.has(mimeType)) {
      return sendJson(res, 400, {
        success: false,
        error: 'Unsupported image type. Allowed: JPEG, PNG, WebP.',
      })
    }

    const cleanBase64 = base64Data.replace(/^data:image\/[a-z+]+;base64,/, '')
    const buffer = Buffer.from(cleanBase64, 'base64')
    if (buffer.length === 0 || buffer.length > MAX_FILE_BYTES) {
      return sendJson(res, 400, {
        success: false,
        error: 'Image must be non-empty and under 5 MB.',
      })
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME
    const apiKey = process.env.CLOUDINARY_API_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000)
      const folder = 'koovalam-blogs'
      const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`
      const signature = crypto.createHash('sha1').update(toSign).digest('hex')

      const form = new FormData()
      form.append('file', `data:${mimeType};base64,${cleanBase64}`)
      form.append('api_key', apiKey)
      form.append('timestamp', String(timestamp))
      form.append('folder', folder)
      form.append('signature', signature)

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        { method: 'POST', body: form }
      )
      const cloudJson = await cloudRes.json()
      if (!cloudRes.ok || !cloudJson.secure_url) {
        console.error('[Cloudinary Upload Error]', cloudJson)
        return sendJson(res, 502, { success: false, error: 'Image cloud upload failed' })
      }

      return sendJson(res, 200, {
        success: true,
        url: cloudJson.secure_url,
        provider: 'cloudinary',
      })
    }

    // Local fallback: save to public/uploads/
    const ext = ALLOWED_MIME.get(mimeType)
    const filename = `blog-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`
    const uploadDir = path.join(ROOT_DIR, 'public', 'uploads')
    fs.mkdirSync(uploadDir, { recursive: true })
    fs.writeFileSync(path.join(uploadDir, filename), buffer)

    return sendJson(res, 200, {
      success: true,
      url: `/uploads/${filename}`,
      provider: 'local',
    })
  } catch (err) {
    if (err.message === 'Payload Too Large') {
      return sendJson(res, 413, { success: false, error: 'Image payload too large (max 5 MB)' })
    }
    console.error('[Admin Upload Error]', err.message)
    return sendJson(res, 500, { success: false, error: 'Image upload failed' })
  }
}
