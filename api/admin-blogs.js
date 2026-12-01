import { query } from './db.js'
import { requireAdmin } from './auth.js'
import { sendJson, parseJsonBody, slugify, sanitizeRichHtml } from './http-utils.js'

const VALID_STATUSES = new Set(['Draft', 'Published', 'Archived'])

export async function handleAdminBlogs(req, res, pathname, searchParams) {
  const admin = await requireAdmin(req, res)
  if (!admin) return

  // /api/admin/blogs
  if (pathname === '/api/admin/blogs') {
    if (req.method === 'GET') {
      try {
        const search = (searchParams.get('search') || '').trim()
        const status = (searchParams.get('status') || '').trim()
        const category = (searchParams.get('category') || '').trim()
        const sort = (searchParams.get('sort') || 'updated_desc').trim()
        const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10) || 20))
        const offset = (page - 1) * limit

        const conditions = []
        const params = []

        if (search) {
          params.push(`%${search}%`)
          conditions.push(`(p.title ILIKE $${params.length} OR p.slug ILIKE $${params.length})`)
        }
        if (status && VALID_STATUSES.has(status)) {
          params.push(status)
          conditions.push(`p.status = $${params.length}`)
        }
        if (category) {
          params.push(category)
          conditions.push(`p.category = $${params.length}`)
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

        let orderBy = 'p.updated_at DESC'
        if (sort === 'published_desc') orderBy = 'p.published_at DESC NULLS LAST, p.updated_at DESC'
        else if (sort === 'published_asc') orderBy = 'p.published_at ASC NULLS LAST, p.updated_at DESC'
        else if (sort === 'views_desc') orderBy = 'views_count DESC, p.updated_at DESC'
        else if (sort === 'views_asc') orderBy = 'views_count ASC, p.updated_at DESC'

        const countResult = await query(
          `SELECT COUNT(*)::int AS total FROM blog_posts p ${whereClause}`,
          params
        )
        const total = countResult.rows[0]?.total || 0

        const listParams = [...params, limit, offset]
        const listResult = await query(
          `SELECT p.id, p.title, p.slug, p.excerpt, p.cover_image_url, p.cover_image_alt,
                  p.category, p.author, p.status, p.featured, p.seo_title, p.seo_description,
                  p.published_at, p.created_at, p.updated_at,
                  COALESCE(v.views_count, 0)::int AS views_count
           FROM blog_posts p
           LEFT JOIN (
             SELECT blog_post_id, COUNT(*)::int AS views_count
             FROM blog_views
             GROUP BY blog_post_id
           ) v ON v.blog_post_id = p.id
           ${whereClause}
           ORDER BY ${orderBy}
           LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
          listParams
        )

        const catResult = await query(
          'SELECT DISTINCT category FROM blog_posts WHERE category <> \'\' ORDER BY category ASC'
        )

        return sendJson(res, 200, {
          success: true,
          posts: listResult.rows,
          total,
          page,
          limit,
          categories: catResult.rows.map((r) => r.category),
        })
      } catch (err) {
        console.error('[Admin Blogs List Error]', err.message)
        return sendJson(res, 500, { success: false, error: 'Failed to load blog posts' })
      }
    }

    if (req.method === 'POST') {
      try {
        const body = await parseJsonBody(req, 4 * 1024 * 1024)
        const title = String(body.title || '').trim()
        const rawSlug = String(body.slug || '').trim()
        const slug = slugify(rawSlug || title)
        const excerpt = String(body.excerpt || '').trim()
        const content = sanitizeRichHtml(body.content || '')
        const coverImageUrl = String(body.cover_image_url || '').trim()
        const coverImageAlt = String(body.cover_image_alt || '').trim()
        const category = String(body.category || 'Wellness & Nature').trim()
        const author = String(body.author || admin.name || 'Koovalam Sanctuary').trim()
        const status = VALID_STATUSES.has(body.status) ? body.status : 'Draft'
        const featured = Boolean(body.featured)
        const seoTitle = String(body.seo_title || '').trim()
        const seoDescription = String(body.seo_description || '').trim()

        if (!title) {
          return sendJson(res, 400, { success: false, error: 'Blog title is required' })
        }
        if (!slug) {
          return sendJson(res, 400, { success: false, error: 'A valid URL slug is required' })
        }

        const existing = await query('SELECT id FROM blog_posts WHERE slug = $1 LIMIT 1', [slug])
        if (existing.rowCount > 0) {
          return sendJson(res, 409, { success: false, error: 'A blog post with this slug already exists' })
        }

        const publishedAt = status === 'Published' ? new Date().toISOString() : null

        const result = await query(
          `INSERT INTO blog_posts (
             title, slug, excerpt, content, cover_image_url, cover_image_alt,
             category, author, status, featured, seo_title, seo_description, published_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           RETURNING *`,
          [
            title,
            slug,
            excerpt,
            content,
            coverImageUrl,
            coverImageAlt,
            category,
            author,
            status,
            featured,
            seoTitle,
            seoDescription,
            publishedAt,
          ]
        )

        return sendJson(res, 201, { success: true, post: result.rows[0] })
      } catch (err) {
        console.error('[Admin Blog Create Error]', err.message)
        return sendJson(res, 500, { success: false, error: 'Failed to create blog post' })
      }
    }

    return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
  }

  // /api/admin/blogs/:id/status
  const statusMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)\/status$/)
  if (statusMatch) {
    if (req.method !== 'PATCH') {
      return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
    }
    const id = parseInt(statusMatch[1], 10)
    try {
      const body = await parseJsonBody(req)
      const status = body.status
      if (!VALID_STATUSES.has(status)) {
        return sendJson(res, 400, { success: false, error: 'Invalid status' })
      }

      const result = await query(
        `UPDATE blog_posts
         SET status = $1,
             published_at = CASE
               WHEN $1 = 'Published' AND published_at IS NULL THEN NOW()
               ELSE published_at
             END,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [status, id]
      )
      if (result.rowCount === 0) {
        return sendJson(res, 404, { success: false, error: 'Blog post not found' })
      }
      return sendJson(res, 200, { success: true, post: result.rows[0] })
    } catch (err) {
      console.error('[Admin Blog Status Error]', err.message)
      return sendJson(res, 500, { success: false, error: 'Failed to update status' })
    }
  }

  // /api/admin/blogs/:id
  const idMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)$/)
  if (idMatch) {
    const id = parseInt(idMatch[1], 10)

    if (req.method === 'GET') {
      try {
        const result = await query(
          `SELECT p.*, COALESCE(v.views_count, 0)::int AS views_count
           FROM blog_posts p
           LEFT JOIN (
             SELECT blog_post_id, COUNT(*)::int AS views_count
             FROM blog_views
             WHERE blog_post_id = $1
             GROUP BY blog_post_id
           ) v ON v.blog_post_id = p.id
           WHERE p.id = $1
           LIMIT 1`,
          [id]
        )
        if (result.rowCount === 0) {
          return sendJson(res, 404, { success: false, error: 'Blog post not found' })
        }
        return sendJson(res, 200, { success: true, post: result.rows[0] })
      } catch (err) {
        console.error('[Admin Blog Get Error]', err.message)
        return sendJson(res, 500, { success: false, error: 'Failed to load blog post' })
      }
    }

    if (req.method === 'PUT') {
      try {
        const existingRes = await query('SELECT * FROM blog_posts WHERE id = $1 LIMIT 1', [id])
        if (existingRes.rowCount === 0) {
          return sendJson(res, 404, { success: false, error: 'Blog post not found' })
        }
        const existing = existingRes.rows[0]

        const body = await parseJsonBody(req, 4 * 1024 * 1024)
        const title = String(body.title ?? existing.title).trim()
        const rawSlug = String(body.slug ?? existing.slug).trim()
        const slug = slugify(rawSlug || title)
        const excerpt = String(body.excerpt ?? existing.excerpt).trim()
        const content =
          body.content !== undefined ? sanitizeRichHtml(body.content) : existing.content
        const coverImageUrl = String(body.cover_image_url ?? existing.cover_image_url).trim()
        const coverImageAlt = String(body.cover_image_alt ?? existing.cover_image_alt).trim()
        const category = String(body.category ?? existing.category).trim()
        const author = String(body.author ?? existing.author).trim()
        const status = VALID_STATUSES.has(body.status) ? body.status : existing.status
        const featured = body.featured !== undefined ? Boolean(body.featured) : existing.featured
        const seoTitle = String(body.seo_title ?? existing.seo_title).trim()
        const seoDescription = String(body.seo_description ?? existing.seo_description).trim()

        if (!title) {
          return sendJson(res, 400, { success: false, error: 'Blog title is required' })
        }
        if (!slug) {
          return sendJson(res, 400, { success: false, error: 'A valid URL slug is required' })
        }

        const slugCheck = await query(
          'SELECT id FROM blog_posts WHERE slug = $1 AND id <> $2 LIMIT 1',
          [slug, id]
        )
        if (slugCheck.rowCount > 0) {
          return sendJson(res, 409, { success: false, error: 'Another blog post already uses this slug' })
        }

        // Preserve existing published_at; set it if transitioning to Published for the first time
        const publishedAt =
          status === 'Published' && !existing.published_at
            ? new Date().toISOString()
            : existing.published_at

        const result = await query(
          `UPDATE blog_posts
           SET title = $1, slug = $2, excerpt = $3, content = $4,
               cover_image_url = $5, cover_image_alt = $6, category = $7,
               author = $8, status = $9, featured = $10, seo_title = $11,
               seo_description = $12, published_at = $13, updated_at = NOW()
           WHERE id = $14
           RETURNING *`,
          [
            title,
            slug,
            excerpt,
            content,
            coverImageUrl,
            coverImageAlt,
            category,
            author,
            status,
            featured,
            seoTitle,
            seoDescription,
            publishedAt,
            id,
          ]
        )

        return sendJson(res, 200, { success: true, post: result.rows[0] })
      } catch (err) {
        console.error('[Admin Blog Update Error]', err.message)
        return sendJson(res, 500, { success: false, error: 'Failed to update blog post' })
      }
    }

    if (req.method === 'DELETE') {
      try {
        const result = await query('DELETE FROM blog_posts WHERE id = $1 RETURNING id', [id])
        if (result.rowCount === 0) {
          return sendJson(res, 404, { success: false, error: 'Blog post not found' })
        }
        return sendJson(res, 200, { success: true })
      } catch (err) {
        console.error('[Admin Blog Delete Error]', err.message)
        return sendJson(res, 500, { success: false, error: 'Failed to delete blog post' })
      }
    }

    return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
  }

  return sendJson(res, 404, { success: false, error: 'Not Found' })
}
