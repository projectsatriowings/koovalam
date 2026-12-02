import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPool } from '../api/db.js'
import { slugify } from '../api/http-utils.js'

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

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

async function run() {
  loadEnv()

  const html = fs.readFileSync(path.join(rootDir, 'public', 'blogs.html'), 'utf8')
  const match = html.match(/const articlesData\s*=\s*(\{[\s\S]*?\n\s*\});/)
  if (!match) {
    throw new Error('Could not find articlesData in public/blogs.html')
  }

  // Evaluate the object literal safely in a local Function scope
  const articlesData = new Function(`return ${match[1]}`)()
  const entries = Object.entries(articlesData)

  const pool = getPool()
  let inserted = 0

  try {
    for (let i = 0; i < entries.length; i++) {
      const [, item] = entries[i]
      const slug = slugify(item.title)
      const coverUrl = item.image.startsWith('/') ? item.image : `/${item.image}`
      const plainText = stripHtml(item.content)
      const excerpt =
        plainText.length > 180 ? `${plainText.slice(0, 177).trim()}...` : plainText
      const featured = i < 3
      // Stagger published_at slightly so ordering matches original order
      const publishedAt = new Date(Date.now() - i * 86400000).toISOString()

      const res = await pool.query(
        `INSERT INTO blog_posts (
           title, slug, excerpt, content, cover_image_url, cover_image_alt,
           category, author, status, featured, seo_title, seo_description, published_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Published',$9,$10,$11,$12)
         ON CONFLICT (slug) DO NOTHING
         RETURNING id`,
        [
          item.title,
          slug,
          excerpt,
          item.content.trim(),
          coverUrl,
          item.imageAlt || item.title,
          item.tag || 'Wellness & Nature',
          item.author || 'Koovalam Sanctuary',
          featured,
          `${item.title} — Koovalam`,
          excerpt,
          publishedAt,
        ]
      )
      if (res.rowCount > 0) {
        inserted++
        console.log(`[Seed Blogs] Imported: ${item.title}`)
      } else {
        console.log(`[Seed Blogs] Already exists (skipped): ${slug}`)
      }
    }
    console.log(`[Seed Blogs] Done. Imported ${inserted} blog(s).`)
  } finally {
    await pool.end()
  }
}

run().catch((err) => {
  console.error('[Seed Blogs Error]', err.message)
  process.exit(1)
})
