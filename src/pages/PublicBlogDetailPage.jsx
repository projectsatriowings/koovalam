import { useEffect, useState } from 'react'
import DOMPurify from 'dompurify'
import { ArrowLeft, Share2 } from 'lucide-react'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'

export default function PublicBlogDetailPage({ slug }) {
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [showViewCount, setShowViewCount] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [copied, setCopied] = useState(false)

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
      <Header onOpenEnquiry={() => { window.location.href = '/#enquiry' }} />
      <main style={{ paddingTop: '110px', paddingBottom: '80px', minHeight: '75vh', background: 'var(--warm-ivory)' }}>
        <div className="wrap" style={{ maxWidth: '820px' }}>
          <a
            href="/blogs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#183D32',
              textDecoration: 'none',
              fontSize: '0.88rem',
              fontWeight: 500,
              marginBottom: '24px',
            }}
          >
            <ArrowLeft size={15} /> Back to The Koovalam Journal
          </a>

          {loading ? (
            <p style={{ padding: '48px 0', color: '#595E57' }}>Loading article…</p>
          ) : notFound || !post ? (
            <div style={{ background: '#FFFFFF', padding: '48px 32px', borderRadius: '12px', textAlign: 'center' }}>
              <h1 style={{ fontFamily: 'var(--font-head)', color: '#102C24', marginTop: 0 }}>Story Not Found</h1>
              <p style={{ color: '#595E57' }}>This article may have been moved or unpublished.</p>
              <a href="/blogs" className="btn-primary-editorial" style={{ display: 'inline-block', marginTop: '12px' }}>
                Browse All Stories
              </a>
            </div>
          ) : (
            <article>
              <div
                style={{
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: '#A1844D',
                  fontWeight: 600,
                  marginBottom: '10px',
                }}
              >
                {post.category}
              </div>

              <h1
                style={{
                  fontFamily: 'var(--font-head, Cormorant Garamond, serif)',
                  fontSize: 'clamp(2rem, 4.5vw, 3.1rem)',
                  lineHeight: 1.15,
                  color: '#102C24',
                  margin: '0 0 16px',
                }}
              >
                {post.title}
              </h1>

              {post.excerpt && (
                <p style={{ fontSize: '1.12rem', lineHeight: 1.6, color: '#595E57', margin: '0 0 20px' }}>
                  {post.excerpt}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingBottom: '20px',
                  marginBottom: '28px',
                  borderBottom: '1px solid rgba(161, 132, 77, 0.25)',
                  fontSize: '0.86rem',
                  color: '#595E57',
                }}
              >
                <div>
                  <span>By <strong style={{ color: '#102C24' }}>{post.author || 'Koovalam Sanctuary'}</strong></span>
                  {post.published_at && (
                    <span>
                      {' '}&bull;{' '}
                      {new Date(post.published_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                  {showViewCount && typeof post.views_count === 'number' && (
                    <span> &bull; {post.views_count.toLocaleString()} views</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#FFFFFF',
                    border: '1px solid rgba(24, 61, 50, 0.2)',
                    borderRadius: '9999px',
                    padding: '6px 14px',
                    fontSize: '0.82rem',
                    color: '#183D32',
                    cursor: 'pointer',
                  }}
                >
                  <Share2 size={13} /> {copied ? 'Link Copied' : 'Share'}
                </button>
              </div>

              {post.cover_image_url && (
                <img
                  src={post.cover_image_url}
                  alt={post.cover_image_alt || post.title}
                  title={post.title}
                  width="900"
                  height="460"
                  style={{
                    width: '100%',
                    maxHeight: '460px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    marginBottom: '32px',
                  }}
                />
              )}

              <div
                className="kvl-rte-body"
                style={{ padding: 0, fontSize: '1.06rem', lineHeight: 1.8 }}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content || '') }}
              />
            </article>
          )}

          {related.length > 0 && (
            <section style={{ marginTop: '64px', paddingTop: '40px', borderTop: '1px solid rgba(161, 132, 77, 0.25)' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-head, Cormorant Garamond, serif)',
                  fontSize: '1.8rem',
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
