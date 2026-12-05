import { useEffect, useMemo, useState } from 'react'
import DOMPurify from 'dompurify'
import { ArrowLeft, BookOpen, Clock, Share2 } from 'lucide-react'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Converts Markdown, browser-wrapped Markdown (e.g. `<span style="white-space: pre-wrap;">## Heading</span><br>`),
 * or plain `<div>` paragraphs into clean semantic HTML with heading IDs for the Table of Contents.
 */
function normalizeArticleHtml(raw) {
  if (!raw) return { html: '', toc: [] }
  let text = String(raw).trim()

  const hasHtmlHeadings = /<h[1-6]\b/i.test(text)
  const hasMarkdownSyntax = /#{1,3}\s+\S|\*\*[^*]+\*\*|(?:^|\n|<br\s*\/?>|<span[^>]*>)\s*[-*]\s+\S/i.test(text)

  let html = text

  if (!hasHtmlHeadings && hasMarkdownSyntax) {
    // Strip contentEditable span/div/p/br wrappers so Markdown lines are cleanly parsed
    text = text
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(div|p|li|tr)>/gi, '\n')
      .replace(/<(div|p|span|font)[^>]*>/gi, '')
      .replace(/<\/(span|font)>/gi, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')

    // Ensure inline `## ` or `### ` headings that got collapsed onto a line start on a new line
    text = text.replace(/\s+(#{2,3}\s+)/g, '\n\n$1')

    const lines = text.split(/\r?\n/)
    const out = []
    let listType = null // 'ul' | 'ol' | null

    const closeList = () => {
      if (listType) {
        out.push(`</${listType}>`)
        listType = null
      }
    }

    const formatInline = (s) =>
      s
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) {
        closeList()
        continue
      }

      if (/^---+$/.test(line)) {
        closeList()
        out.push('<hr />')
        continue
      }

      // Markdown table block
      if (line.startsWith('|') && line.endsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
        closeList()
        const headers = line.slice(1, -1).split('|').map((c) => c.trim())
        i += 1 // skip separator row
        const rows = []
        while (i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
          i += 1
          rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim()))
        }
        out.push(
          `<div class="kvl-table-wrap"><table><thead><tr>${headers
            .map((h) => `<th>${formatInline(h)}</th>`)
            .join('')}</tr></thead><tbody>${rows
            .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table></div>`
        )
        continue
      }

      const h3 = line.match(/^###\s+(.+)$/)
      if (h3) {
        closeList()
        out.push(`<h3>${formatInline(h3[1])}</h3>`)
        continue
      }

      const h2 = line.match(/^##\s+(.+)$/)
      if (h2) {
        closeList()
        out.push(`<h2>${formatInline(h2[1])}</h2>`)
        continue
      }

      const h1 = line.match(/^#\s+(.+)$/)
      if (h1) {
        closeList()
        out.push(`<h2>${formatInline(h1[1])}</h2>`)
        continue
      }

      const bq = line.match(/^>\s+(.+)$/)
      if (bq) {
        closeList()
        out.push(`<blockquote>${formatInline(bq[1])}</blockquote>`)
        continue
      }

      const ul = line.match(/^[-*]\s+(.+)$/)
      if (ul) {
        if (listType !== 'ul') {
          closeList()
          out.push('<ul>')
          listType = 'ul'
        }
        out.push(`<li>${formatInline(ul[1])}</li>`)
        continue
      }

      const ol = line.match(/^\d+\.\s+(.+)$/)
      if (ol) {
        if (listType !== 'ol') {
          closeList()
          out.push('<ol>')
          listType = 'ol'
        }
        out.push(`<li>${formatInline(ol[1])}</li>`)
        continue
      }

      closeList()
      out.push(`<p>${formatInline(line)}</p>`)
    }

    closeList()
    html = out.join('\n')
  }

  // Extract H2 headings and inject stable IDs for Table of Contents
  const toc = []
  const usedIds = new Set()
  html = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (match, attrs, inner) => {
    const plain = inner.replace(/<[^>]+>/g, '').trim()
    let id = slugifyHeading(plain) || `section-${toc.length + 1}`
    while (usedIds.has(id)) {
      id = `${id}-${toc.length + 1}`
    }
    usedIds.add(id)
    toc.push({ id, title: plain })
    if (/\bid\s*=/.test(attrs)) return match
    return `<h2${attrs} id="${id}">${inner}</h2>`
  })

  return { html, toc }
}

function estimateReadTime(html) {
  const plain = String(html || '').replace(/<[^>]+>/g, ' ').trim()
  const words = plain ? plain.split(/\s+/).length : 0
  return Math.max(1, Math.round(words / 200))
}

export default function PublicBlogDetailPage({ slug }) {
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [showViewCount, setShowViewCount] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [copied, setCopied] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeHeading, setActiveHeading] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setNotFound(false)

    ;(async () => {
      try {
        const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`)
        const json = await res.json()
        if (!active) return
        if (!res.ok || !json.success) {
          setNotFound(true)
          return
        }
        setPost(json.post)
        setRelated(json.related || [])
        setShowViewCount(Boolean(json.showViewCount))
        document.title = json.post.seo_title || `${json.post.title} — Koovalam`

        // Record view server-side
        fetch(`/api/blogs/${encodeURIComponent(slug)}/view`, { method: 'POST' }).catch(() => {})
      } catch {
        if (active) setNotFound(true)
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [slug])

  const { sanitizedHtml, toc } = useMemo(() => {
    if (!post?.content) return { sanitizedHtml: '', toc: [] }
    const { html, toc: headings } = normalizeArticleHtml(post.content)
    return {
      sanitizedHtml: DOMPurify.sanitize(html),
      toc: headings,
    }
  }, [post?.content])

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const total = doc.scrollHeight - doc.clientHeight
      setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0)

      if (toc.length > 0) {
        let current = toc[0].id
        for (const item of toc) {
          const el = document.getElementById(item.id)
          if (el && el.getBoundingClientRect().top <= 160) {
            current = item.id
          }
        }
        setActiveHeading(current)
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [toc])

  const readMinutes = useMemo(() => estimateReadTime(sanitizedHtml), [sanitizedHtml])

  function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({ title: post?.title, url }).catch(() => {})
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    }
  }

  return (
    <>
      <div className="kvl-read-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      <Header forceSolid onOpenEnquiry={() => { window.location.href = '/#enquiry' }} />
      <main className="kvl-article-page">
        <div className="wrap">
          {loading ? (
            <div className="kvl-article-hero-wrap">
              <div className="kvl-article-card-body" style={{ textAlign: 'center', color: '#595E57' }}>
                Loading article…
              </div>
            </div>
          ) : notFound || !post ? (
            <div className="kvl-article-hero-wrap">
              <div className="kvl-article-card-body" style={{ textAlign: 'center' }}>
                <h1 className="kvl-article-title" style={{ fontSize: '2.2rem' }}>Story Not Found</h1>
                <p style={{ color: '#595E57', marginBottom: '20px' }}>
                  This article may have been moved or unpublished.
                </p>
                <a href="/blogs" className="btn-primary-editorial" style={{ display: 'inline-block' }}>
                  Browse All Stories
                </a>
              </div>
            </div>
          ) : (
            <article>
              {/* Centered Editorial Header */}
              <header className="kvl-article-hero-wrap">
                <a href="/blogs" className="kvl-back-link">
                  <ArrowLeft size={15} /> Back to The Koovalam Journal
                </a>

                <div className="kvl-article-kicker-row">
                  {post.category && <span className="kvl-article-cat-pill">{post.category}</span>}
                  <span className="kvl-article-readtime">
                    <Clock size={13} /> {readMinutes} min read
                  </span>
                </div>

                <h1 className="kvl-article-title">{post.title}</h1>

                {post.excerpt && <p className="kvl-article-excerpt">{post.excerpt}</p>}

                <div className="kvl-article-meta-bar">
                  <div>
                    <span>
                      By <strong style={{ color: '#102C24' }}>{post.author || 'Koovalam Sanctuary'}</strong>
                    </span>
                    {post.published_at && (
                      <span>
                        {' '}
                        ·{' '}
                        {new Date(post.published_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                    {showViewCount && typeof post.views_count === 'number' && (
                      <span> · {post.views_count.toLocaleString('en-IN')} views</span>
                    )}
                  </div>

                  <button type="button" onClick={handleShare} className="kvl-article-share-btn">
                    <Share2 size={13} /> {copied ? 'Link Copied' : 'Share Story'}
                  </button>
                </div>
              </header>

              {/* Wide Framed Cover Image */}
              {post.cover_image_url && (
                <div className="kvl-article-cover-stage">
                  <div className="kvl-article-cover-wrap">
                    <img
                      src={post.cover_image_url}
                      alt={post.cover_image_alt || post.title}
                      title={post.title}
                      width="960"
                      height="500"
                      className="kvl-article-cover-img"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fallback) {
                          e.currentTarget.dataset.fallback = '1'
                          e.currentTarget.src = '/images/tea-plantation-walk.jpg'
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 2-Column Reading Layout: Sticky Table of Contents + Editorial Body */}
              <div className={`kvl-article-layout ${toc.length > 1 ? 'has-toc' : 'no-toc'}`}>
                {toc.length > 1 && (
                  <aside className="kvl-article-toc" aria-label="In this article">
                    <div className="kvl-toc-card">
                      <div className="kvl-toc-title">
                        <BookOpen size={14} /> In This Guide
                      </div>
                      <nav className="kvl-toc-list">
                        {toc.map((item) => (
                          <a
                            key={item.id}
                            href={`#${item.id}`}
                            className={`kvl-toc-link ${activeHeading === item.id ? 'active' : ''}`}
                          >
                            {item.title}
                          </a>
                        ))}
                      </nav>
                    </div>
                  </aside>
                )}

                <div className="kvl-article-main-col">
                  <div className="kvl-article-card-body">
                    <div
                      className="kvl-article-prose"
                      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                    />
                  </div>

                  {/* Sanctuary Retreat Invitation */}
                  <section className="kvl-article-retreat-cta" aria-label="Retreat Invitation">
                    <div
                      style={{
                        fontSize: '0.72rem',
                        letterSpacing: '0.16em',
                        textTransform: 'uppercase',
                        color: '#C8AF7B',
                        fontWeight: 600,
                      }}
                    >
                      ✦ Experience This in Wayanad ✦
                    </div>
                    <h2>Join Our 4-Day Spiritual Wellness Retreat</h2>
                    <p>
                      Intimate sanctuary stays at Oxyfarm Resorts, Wayanad — guided gentle yoga, pranayama, sattvic Kerala meals, and sacred heritage walks.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
                      <a
                        href="/#enquiry"
                        style={{
                          background: '#C8AF7B',
                          color: '#102C24',
                          padding: '11px 24px',
                          borderRadius: '9999px',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          textDecoration: 'none',
                        }}
                      >
                        Enquire for Retreat →
                      </a>
                      <a
                        href="/blogs"
                        style={{
                          background: 'transparent',
                          color: '#F7F4EC',
                          border: '1px solid rgba(247, 244, 236, 0.35)',
                          padding: '11px 22px',
                          borderRadius: '9999px',
                          fontWeight: 500,
                          fontSize: '0.9rem',
                          textDecoration: 'none',
                        }}
                      >
                        More Journal Stories
                      </a>
                    </div>
                  </section>
                </div>
              </div>
            </article>
          )}

          {related.length > 0 && (
            <section
              style={{
                maxWidth: '1080px',
                margin: '64px auto 0',
                paddingTop: '36px',
                borderTop: '1px solid rgba(161, 132, 77, 0.25)',
              }}
            >
              <h2
                style={{
                  fontFamily: 'var(--font-head, Cormorant Garamond, serif)',
                  fontSize: '1.9rem',
                  color: '#102C24',
                  marginBottom: '24px',
                }}
              >
                More from The Koovalam Journal
              </h2>
              <div className="home-blogs-grid">
                {related.map((r) => (
                  <article key={r.id} className="home-blog-card">
                    <a href={`/blog/${r.slug}`} className="home-blog-link">
                      <div className="home-blog-media">
                        <img
                          src={r.cover_image_url || '/images/bilva-leaves.webp'}
                          alt={r.cover_image_alt || r.title}
                          title={r.title}
                          width="500"
                          height="320"
                          loading="lazy"
                        />
                        <span className="home-blog-badge">{r.category}</span>
                      </div>
                      <div className="home-blog-content">
                        <h3 className="home-blog-title">{r.title}</h3>
                        <p className="home-blog-snippet">{r.excerpt}</p>
                      </div>
                    </a>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
