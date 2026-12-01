import crypto from 'node:crypto'
import { query } from './db.js'
import { getAdminFromRequest } from './auth.js'
import { sendJson, getClientIp } from './http-utils.js'

const BOT_UA_REGEX = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|pingdom|uptime/i

function classifyUserAgent(ua) {
  if (!ua) return 'unknown'
  if (/mobile|android|iphone|ipad|ipod/i.test(ua)) return 'mobile'
  return 'desktop'
}

function classifyTrafficSource(referrer) {
  if (!referrer) return 'direct'
  const lower = referrer.toLowerCase()
  if (/google\.|bing\.|duckduckgo\.|yahoo\.|ecosia\.|baidu\./.test(lower)) return 'search'
  if (/instagram\.|facebook\.|fb\.|t\.co|twitter\.|x\.com|linkedin\.|pinterest\.|youtube\./.test(lower)) {
    return 'social'
  }
  return 'referral'
}

export async function handlePublicBlogs(req, res, pathname, searchParams) {
  const showViewCount = process.env.PUBLIC_SHOW_VIEW_COUNT === 'true'

  // GET /api/blogs
  if (pathname === '/api/blogs') {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }
    try {
      const category = (searchParams.get('category') || '').trim()
      const search = (searchParams.get('search') || '').trim()
      const featured = searchParams.get('featured')
      const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
      const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '12', 10) || 12))
      const offset = (page - 1) * limit

      const conditions = [`p.status = 'Published'`]
      const params = []

      if (category && category !== 'All') {
        params.push(category)
        conditions.push(`p.category = $${params.length}`)
      }
      if (search) {
        params.push(`%${search}%`)
        conditions.push(`(p.title ILIKE $${params.length} OR p.excerpt ILIKE $${params.length})`)
      }
      if (featured === 'true') {
        conditions.push(`p.featured = TRUE`)
      }

      const whereClause = `WHERE ${conditions.join(' AND ')}`

      const countRes = await query(
        `SELECT COUNT(*)::int AS total FROM blog_posts p ${whereClause}`,
        params
      )
      const total = countRes.rows[0]?.total || 0

      const listParams = [...params, limit, offset]
      const viewsSelect = showViewCount ? ', COALESCE(v.views_count, 0)::int AS views_count' : ''
      const viewsJoin = showViewCount
        ? 'LEFT JOIN (SELECT blog_post_id, COUNT(*)::int AS views_count FROM blog_views GROUP BY blog_post_id) v ON v.blog_post_id = p.id'
        : ''

      const listRes = await query(
        `SELECT p.id, p.title, p.slug, p.excerpt, p.cover_image_url, p.cover_image_alt,
                p.category, p.author, p.featured, p.published_at
                ${viewsSelect}
         FROM blog_posts p
         ${viewsJoin}
         ${whereClause}
         ORDER BY p.featured DESC, p.published_at DESC NULLS LAST
         LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
        listParams
      )

      const catRes = await query(
        `SELECT DISTINCT category FROM blog_posts WHERE status = 'Published' AND category <> '' ORDER BY category ASC`
      )

      return sendJson(res, 200, {
        success: true,
        posts: listRes.rows,
        total,
        page,
        limit,
        categories: catRes.rows.map((r) => r.category),
        showViewCount,
      })
    } catch (err) {
      console.error('[Public Blogs List Error]', err.message)
      return sendJson(res, 500, { success: false, error: 'Failed to load blogs' })
    }
  }

  // POST /api/blogs/:slug/view
  const viewMatch = pathname.match(/^\/api\/blogs\/([a-z0-9-]+)\/view$/)
  if (viewMatch) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }

    const slug = viewMatch[1]
    const ua = String(req.headers['user-agent'] || '')

    // Exclude bots and logged-in admins
    if (BOT_UA_REGEX.test(ua) || getAdminFromRequest(req)) {
      return sendJson(res, 200, { success: true, counted: false })
    }

    try {
      const postRes = await query(
        `SELECT id FROM blog_posts WHERE slug = $1 AND status = 'Published' LIMIT 1`,
        [slug]
      )
      if (postRes.rowCount === 0) {
        return sendJson(res, 404, { success: false, error: 'Blog post not found' })
      }
      const postId = postRes.rows[0].id

      const ip = getClientIp(req)
      const dayBucket = new Date().toISOString().slice(0, 10)
      const salt = process.env.SESSION_SECRET || 'koovalam-view-salt'
      const visitorIdentifier = crypto
        .createHash('sha256')
        .update(`${ip}|${ua}|${slug}|${dayBucket}|${salt}`)
        .digest('hex')
        .slice(0, 32)

      // Deduplicate within 6 hours
      const recentRes = await query(
        `SELECT 1 FROM blog_views
         WHERE blog_post_id = $1
           AND visitor_identifier = $2
           AND viewed_at >= NOW() - INTERVAL '6 hours'
         LIMIT 1`,
        [postId, visitorIdentifier]
      )
      if (recentRes.rowCount > 0) {
        return sendJson(res, 200, { success: true, counted: false })
      }

      const referrer = String(req.headers.referer || '').slice(0, 500)
      const uaCategory = classifyUserAgent(ua)
      const trafficSource = classifyTrafficSource(referrer)

      await query(
        `INSERT INTO blog_views (blog_post_id, visitor_identifier, referrer, user_agent_category, traffic_source)
         VALUES ($1, $2, $3, $4, $5)`,
        [postId, visitorIdentifier, referrer, uaCategory, trafficSource]
      )

      return sendJson(res, 200, { success: true, counted: true })
    } catch (err) {
      console.error('[Public Blog View Error]', err.message)
      return sendJson(res, 500, { success: false, error: 'Failed to record view' })
    }
  }

  // GET /api/blogs/:slug
  const slugMatch = pathname.match(/^\/api\/blogs\/([a-z0-9-]+)$/)
  if (slugMatch) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }
    const slug = slugMatch[1]
    try {
      const viewsSelect = showViewCount ? ', COALESCE(v.views_count, 0)::int AS views_count' : ''
      const viewsJoin = showViewCount
        ? 'LEFT JOIN (SELECT blog_post_id, COUNT(*)::int AS views_count FROM blog_views GROUP BY blog_post_id) v ON v.blog_post_id = p.id'
        : ''

      const postRes = await query(
        `SELECT p.id, p.title, p.slug, p.excerpt, p.content, p.cover_image_url, p.cover_image_alt,
                p.category, p.author, p.featured, p.seo_title, p.seo_description, p.published_at
                ${viewsSelect}
         FROM blog_posts p
         ${viewsJoin}
         WHERE p.slug = $1 AND p.status = 'Published'
         LIMIT 1`,
        [slug]
      )
      if (postRes.rowCount === 0) {
        return sendJson(res, 404, { success: false, error: 'Blog post not found' })
      }
      const post = postRes.rows[0]

      const relatedRes = await query(
        `SELECT id, title, slug, excerpt, cover_image_url, cover_image_alt, category, author, published_at
         FROM blog_posts
         WHERE status = 'Published' AND id <> $1
         ORDER BY (category = $2) DESC, published_at DESC NULLS LAST
         LIMIT 3`,
        [post.id, post.category]
      )

      return sendJson(res, 200, {
        success: true,
        post,
        related: relatedRes.rows,
        showViewCount,
      })
    } catch (err) {
      console.error('[Public Blog Detail Error]', err.message)
      return sendJson(res, 500, { success: false, error: 'Failed to load blog post' })
    }
  }

  return sendJson(res, 404, { success: false, error: 'Not Found' })
}
