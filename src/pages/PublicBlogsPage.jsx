import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import { LeafMark } from '../components/Logo.jsx'

export default function PublicBlogsPage() {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCat, setSelectedCat] = useState('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [showViewCount, setShowViewCount] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    ;(async () => {
      try {
        const params = new URLSearchParams({ page: String(page), limit: '9' })
        if (selectedCat !== 'All') params.set('category', selectedCat)
        if (search.trim()) params.set('search', search.trim())
        const res = await fetch(`/api/blogs?${params.toString()}`)
        const json = await res.json()
        if (active && json.success) {
          setPosts(json.posts || [])
          setCategories(json.categories || [])
          setTotal(json.total || 0)
          setShowViewCount(Boolean(json.showViewCount))
        }
      } catch (err) {
        console.error('Failed to load blogs:', err)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [page, selectedCat, search])

  const totalPages = Math.max(1, Math.ceil(total / 9))

  return (
    <>
      <Header forceSolid onOpenEnquiry={() => { window.location.href = '/contact' }} />
      <main style={{ paddingTop: '110px', paddingBottom: '80px', minHeight: '75vh', background: 'var(--warm-ivory)' }}>
        <div className="wrap">
          <div className="section-head-travel text-center" style={{ marginBottom: '40px' }}>
            <div className="travel-eyebrow">
              <LeafMark color="var(--antique-brass)" size={13} />
              <span>THE KOOVALAM JOURNAL</span>
            </div>
            <h1 className="travel-heading" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
              Stories of Stillness, <span className="serif-italic">Nature &amp; Mindful Living</span>
            </h1>
            <p className="travel-lede">
              Essays and reflections from our sanctuary in Wayanad — exploring Ayurvedic wisdom, gentle breathwork, and conscious living.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '32px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['All', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setPage(1)
                    setSelectedCat(cat)
                  }}
                  style={{
                    padding: '7px 16px',
                    borderRadius: '9999px',
                    border: '1px solid rgba(24, 61, 50, 0.2)',
                    background: selectedCat === cat ? '#183D32' : '#FFFFFF',
                    color: selectedCat === cat ? '#F7F4EC' : '#183D32',
                    fontSize: '0.84rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '320px' }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#595E57' }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(1)
                  setSearch(e.target.value)
                }}
                placeholder="Search articles…"
                style={{
                  padding: '9px 14px 9px 36px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(24, 61, 50, 0.2)',
                  background: '#FFFFFF',
                  fontSize: '0.88rem',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', padding: '48px', color: '#595E57' }}>Loading stories…</p>
          ) : posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 20px', background: '#FFFFFF', borderRadius: '12px' }}>
              <p style={{ fontSize: '1.1rem', color: '#102C24', margin: '0 0 8px' }}>No stories published yet.</p>
              <p style={{ color: '#595E57', margin: 0 }}>Please check back soon for new reflections from Wayanad.</p>
            </div>
          ) : (
            <div className="home-blogs-grid">
              {posts.map((blog) => (
                <article key={blog.id} className="home-blog-card">
                  <a href={`/blog/${blog.slug}`} className="home-blog-link" aria-label={`Read ${blog.title}`}>
                    <div className="home-blog-media">
                      <img
                        src={blog.cover_image_url || '/images/bilva-leaves.webp'}
                        alt={blog.cover_image_alt || blog.title}
                        title={blog.title}
                        width="500"
                        height="320"
                        loading="lazy"
                      />
                      <span className="home-blog-badge">{blog.category}</span>
                    </div>
                    <div className="home-blog-content">
                      <div className="home-blog-meta">
                        <span className="meta-source">{blog.author || 'Koovalam Sanctuary'}</span>
                        {blog.published_at && (
                          <>
                            <span className="meta-dot">&bull;</span>
                            <span>
                              {new Date(blog.published_at).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </>
                        )}
                        {showViewCount && typeof blog.views_count === 'number' && (
                          <>
                            <span className="meta-dot">&bull;</span>
                            <span>{blog.views_count.toLocaleString()} views</span>
                          </>
                        )}
                      </div>
                      <h2 className="home-blog-title">{blog.title}</h2>
                      <p className="home-blog-snippet">{blog.excerpt}</p>
                      <div className="home-blog-cta">
                        <span className="btn-read-text">Read Full Story</span>
                      </div>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '40px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
