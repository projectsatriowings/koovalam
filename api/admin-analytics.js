import { query } from './db.js'
import { requireAdmin } from './auth.js'
import { sendJson } from './http-utils.js'

export async function handleAdminAnalytics(req, res, pathname, searchParams) {
  const admin = await requireAdmin(req, res)
  if (!admin) return

  if (req.method !== 'GET') {
    return sendJson(res, 405, { success: false, error: 'Method Not Allowed' })
  }

  try {
    const range = (searchParams.get('range') || '30d').trim()
    const granularity = (searchParams.get('granularity') || 'day').trim()
    const fromParam = searchParams.get('from')
    const toParam = searchParams.get('to')
    const search = (searchParams.get('search') || '').trim()
    const sort = (searchParams.get('sort') || 'views_desc').trim()

    let startDate
    let endDate = new Date()

    if (range === 'custom' && fromParam && toParam) {
      startDate = new Date(fromParam)
      endDate = new Date(toParam)
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        return sendJson(res, 400, { success: false, error: 'Invalid custom date range' })
      }
      endDate.setHours(23, 59, 59, 999)
    } else {
      const days = range === '7d' ? 7 : range === '90d' ? 90 : 30
      startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    }

    const truncUnit =
      granularity === 'month' ? 'month' : granularity === 'week' ? 'week' : 'day'

    // 1. Overview stats
    const [countsRes, viewsRes, mostViewedRes] = await Promise.all([
      query(`
        SELECT
          COUNT(*) FILTER (WHERE status = 'Published')::int AS total_published,
          COUNT(*) FILTER (WHERE status = 'Draft')::int AS total_drafts
        FROM blog_posts
      `),
      query(`
        SELECT
          COUNT(*)::int AS total_views,
          COUNT(*) FILTER (WHERE viewed_at >= DATE_TRUNC('day', NOW()))::int AS views_today,
          COUNT(*) FILTER (WHERE viewed_at >= DATE_TRUNC('month', NOW()))::int AS views_this_month
        FROM blog_views
      `),
      query(`
        SELECT p.id, p.title, p.slug, COUNT(v.id)::int AS views
        FROM blog_posts p
        JOIN blog_views v ON v.blog_post_id = p.id
        GROUP BY p.id, p.title, p.slug
        ORDER BY views DESC
        LIMIT 1
      `),
    ])

    const overview = {
      total_published: countsRes.rows[0]?.total_published || 0,
      total_drafts: countsRes.rows[0]?.total_drafts || 0,
      total_views: viewsRes.rows[0]?.total_views || 0,
      views_today: viewsRes.rows[0]?.views_today || 0,
      views_this_month: viewsRes.rows[0]?.views_this_month || 0,
      most_viewed_blog: mostViewedRes.rows[0] || null,
    }

    // 2. Time-series views
    const seriesRes = await query(
      `SELECT DATE_TRUNC($1, viewed_at) AS bucket, COUNT(*)::int AS views
       FROM blog_views
       WHERE viewed_at >= $2 AND viewed_at <= $3
       GROUP BY bucket
       ORDER BY bucket ASC`,
      [truncUnit, startDate.toISOString(), endDate.toISOString()]
    )

    // 3. Top performing blogs
    const topParams = []
    let topWhere = ''
    if (search) {
      topParams.push(`%${search}%`)
      topWhere = `WHERE p.title ILIKE $1`
    }

    let orderBy = 'views DESC, p.published_at DESC NULLS LAST'
    if (sort === 'published_desc') orderBy = 'p.published_at DESC NULLS LAST, views DESC'
    else if (sort === 'views_asc') orderBy = 'views ASC, p.published_at DESC NULLS LAST'

    const topPostsRes = await query(
      `SELECT p.id, p.title, p.slug, p.status, p.published_at,
              COUNT(v.id)::int AS views
       FROM blog_posts p
       LEFT JOIN blog_views v ON v.blog_post_id = p.id
       ${topWhere}
       GROUP BY p.id, p.title, p.slug, p.status, p.published_at
       ORDER BY ${orderBy}
       LIMIT 25`,
      topParams
    )

    // 4. Traffic sources
    const sourcesRes = await query(
      `SELECT traffic_source, COUNT(*)::int AS views
       FROM blog_views
       WHERE viewed_at >= $1 AND viewed_at <= $2
       GROUP BY traffic_source
       ORDER BY views DESC`,
      [startDate.toISOString(), endDate.toISOString()]
    )

    return sendJson(res, 200, {
      success: true,
      overview,
      series: seriesRes.rows.map((r) => ({
        date: r.bucket,
        views: r.views,
      })),
      top_posts: topPostsRes.rows,
      traffic_sources: sourcesRes.rows,
    })
  } catch (err) {
    console.error('[Admin Analytics Error]', err.message)
    return sendJson(res, 500, { success: false, error: 'Failed to load analytics' })
  }
}
