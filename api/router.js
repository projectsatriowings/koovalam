import { handleAdminAuth } from './admin-auth.js'
import { handleAdminBlogs } from './admin-blogs.js'
import { handleAdminUpload } from './admin-upload.js'
import { handleAdminAnalytics } from './admin-analytics.js'
import { handlePublicBlogs } from './public-blogs.js'
import { query } from './db.js'

/**
 * Unified API router for both production (server.js) and development (vite.config.js).
 * Returns true if the request was handled, false otherwise.
 */
export async function handleApiRequest(req, res, pathname, searchParams) {
  if (pathname.startsWith('/api/admin/auth/')) {
    await handleAdminAuth(req, res, pathname)
    return true
  }
  if (pathname === '/api/admin/upload') {
    await handleAdminUpload(req, res)
    return true
  }
  if (pathname === '/api/admin/analytics') {
    await handleAdminAnalytics(req, res, pathname, searchParams)
    return true
  }
  if (pathname === '/api/admin/blogs' || pathname.startsWith('/api/admin/blogs/')) {
    await handleAdminBlogs(req, res, pathname, searchParams)
    return true
  }
  if (pathname === '/api/blogs' || pathname.startsWith('/api/blogs/')) {
    await handlePublicBlogs(req, res, pathname, searchParams)
    return true
  }
  return false
}

/**
 * Generates dynamic XML sitemap including static pages and all published blog posts.
 */
export async function generateDynamicSitemap(siteUrl = 'https://koovalam.com') {
  const base = siteUrl.replace(/\/+$/, '')
  const staticUrls = [
    { loc: `${base}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${base}/blogs`, priority: '0.9', changefreq: 'daily' },
    { loc: `${base}/faq.html`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${base}/privacy-policy.html`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${base}/terms.html`, priority: '0.3', changefreq: 'yearly' },
  ]

  let blogUrls = []
  try {
    if (process.env.DATABASE_URL) {
      const result = await query(
        `SELECT slug, updated_at, published_at
         FROM blog_posts
         WHERE status = 'Published'
         ORDER BY published_at DESC NULLS LAST`
      )
      blogUrls = result.rows.map((row) => ({
        loc: `${base}/blog/${row.slug}`,
        lastmod: new Date(row.updated_at || row.published_at || Date.now()).toISOString().slice(0, 10),
        priority: '0.8',
        changefreq: 'weekly',
      }))
    }
  } catch (err) {
    console.warn('[Sitemap DB Warning]', err.message)
  }

  const allUrls = [...staticUrls, ...blogUrls]
  const items = allUrls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>`
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Injects SEO metadata and Article JSON-LD into dist/index.html for /blog/:slug
 * so search engines and social crawlers see full metadata without executing JS.
 */
export async function injectBlogSeoHtml(htmlTemplate, slug, siteUrl = 'https://koovalam.com') {
  if (!process.env.DATABASE_URL) return htmlTemplate
  try {
    const res = await query(
      `SELECT title, slug, excerpt, cover_image_url, author, seo_title, seo_description, published_at, updated_at
       FROM blog_posts
       WHERE slug = $1 AND status = 'Published'
       LIMIT 1`,
      [slug]
    )
    if (res.rowCount === 0) return htmlTemplate
    const post = res.rows[0]
    const base = siteUrl.replace(/\/+$/, '')
    const canonical = `${base}/blog/${post.slug}`
    const title = escapeHtmlAttr(post.seo_title || `${post.title} — The Koovalam Journal`)
    const desc = escapeHtmlAttr(post.seo_description || post.excerpt || '')
    const image = escapeHtmlAttr(
      post.cover_image_url?.startsWith('http')
        ? post.cover_image_url
        : `${base}${post.cover_image_url || '/images/bilva-leaves.webp'}`
    )

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.seo_description || post.excerpt || '',
      image: [image],
      datePublished: post.published_at || post.updated_at,
      dateModified: post.updated_at || post.published_at,
      author: {
        '@type': 'Person',
        name: post.author || 'Koovalam Sanctuary',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Koovalam',
        url: base,
      },
      mainEntityOfPage: canonical,
    })

    const metaBlock = `
  <title>${title}</title>
  <meta name="description" content="${desc}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:url" content="${canonical}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${image}" />
  <script type="application/ld+json">${jsonLd}</script>
`
    return htmlTemplate
      .replace(/<title>[\s\S]*?<\/title>/i, '')
      .replace(/<meta\s+name="description"[^>]*>/i, '')
      .replace(/<link\s+rel="canonical"[^>]*>/i, '')
      .replace('</head>', `${metaBlock}</head>`)
  } catch (err) {
    console.warn('[SEO Inject Warning]', err.message)
    return htmlTemplate
  }
}
