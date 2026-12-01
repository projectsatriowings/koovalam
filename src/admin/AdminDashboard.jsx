import { useCallback, useEffect, useState } from 'react'
import {
  BarChart3,
  FileText,
  LogOut,
  Plus,
  Search,
  Edit3,
  Trash2,
  ExternalLink,
} from 'lucide-react'
import { LeafMark } from '../components/Logo.jsx'
import AnalyticsView from './AnalyticsView.jsx'
import BlogEditor from './BlogEditor.jsx'
import AdminLogin from './AdminLogin.jsx'
import './admin.css'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [tab, setTab] = useState('overview') // 'overview' | 'blogs' | 'editor'
  const [editingId, setEditingId] = useState(null)

  // Blog management state
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sort, setSort] = useState('updated_desc')
  const [loadingPosts, setLoadingPosts] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch('/api/admin/auth/me')
        const json = await res.json()
        if (active && res.ok && json.success) {
          setUser(json.user)
        }
      } catch {}
      if (active) setAuthChecking(false)
    })()
    return () => {
      active = false
    }
  }, [])

  const loadPosts = useCallback(async () => {
    if (!user) return
    setLoadingPosts(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
        sort,
      })
      if (search) params.set('search', search)
      if (statusFilter) params.set('status', statusFilter)
      if (categoryFilter) params.set('category', categoryFilter)

      const res = await fetch(`/api/admin/blogs?${params.toString()}`)
      const json = await res.json()
      if (json.success) {
        setPosts(json.posts || [])
        setTotal(json.total || 0)
        setCategories(json.categories || [])
      }
    } catch (err) {
      console.error('Failed to load blogs:', err)
    } finally {
      setLoadingPosts(false)
    }
  }, [user, page, search, statusFilter, categoryFilter, sort])

  useEffect(() => {
    if (tab === 'blogs') {
      loadPosts()
    }
  }, [tab, loadPosts])

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
    setUser(null)
    window.history.pushState({}, '', '/admin/login')
  }

  async function handleStatusChange(id, newStatus) {
    const res = await fetch(`/api/admin/blogs/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    if (res.ok) {
      loadPosts()
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete "${title}"? This will also remove its view analytics.`)) {
      return
    }
    const res = await fetch(`/api/admin/blogs/${id}`, { method: 'DELETE' })
    if (res.ok) {
      loadPosts()
    }
  }

  function openEditor(id = null) {
    setEditingId(id)
    setTab('editor')
  }

  if (authChecking) {
    return (
      <div className="kvl-admin-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#595E57' }}>Verifying session…</p>
      </div>
    )
  }

  if (!user) {
    return <AdminLogin onSuccess={(u) => setUser(u)} />
  }

  const totalPages = Math.max(1, Math.ceil(total / 15))

  return (
    <div className="kvl-admin-shell">
      <header className="kvl-admin-header">
        <a href="/admin" className="kvl-admin-brand" onClick={(e) => { e.preventDefault(); setTab('overview') }}>
          <LeafMark color="#C8AF7B" size={18} />
          <div>
            <div className="kvl-admin-brand-title">KOOVALAM</div>
            <div className="kvl-admin-brand-sub">Journal Admin</div>
          </div>
        </a>

        <nav className="kvl-admin-nav" aria-label="Admin navigation">
          <button
            type="button"
            className={`kvl-nav-btn ${tab === 'overview' ? 'active' : ''}`}
            onClick={() => setTab('overview')}
          >
            <BarChart3 size={16} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`kvl-nav-btn ${tab === 'blogs' || tab === 'editor' ? 'active' : ''}`}
            onClick={() => setTab('blogs')}
          >
            <FileText size={16} />
            <span>Blogs</span>
          </button>
          <button
            type="button"
            className="kvl-nav-btn"
            onClick={() => openEditor(null)}
            style={{ color: '#C8AF7B' }}
          >
            <Plus size={16} />
            <span>New Story</span>
          </button>
          <button type="button" className="kvl-nav-btn" onClick={handleLogout} title="Sign out">
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </nav>
      </header>

      <main className="kvl-admin-main">
        {tab === 'overview' && <AnalyticsView onEditBlog={(id) => openEditor(id)} />}

        {tab === 'editor' && (
          <BlogEditor
            blogId={editingId}
            onBack={() => setTab('blogs')}
            onSaved={() => {
              setTab('blogs')
              loadPosts()
            }}
          />
        )}

        {tab === 'blogs' && (
          <div>
            <div className="kvl-page-head">
              <div>
                <h1 className="kvl-page-title">Blog Management</h1>
                <p className="kvl-page-sub">{total} total stories in The Koovalam Journal</p>
              </div>
              <button type="button" className="kvl-btn kvl-btn-primary" onClick={() => openEditor(null)}>
                <Plus size={16} /> Write New Story
              </button>
            </div>

            {/* Filters */}
            <div
              className="kvl-card"
              style={{
                marginBottom: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
              }}
            >
              <div style={{ position: 'relative', flex: '1 1 220px' }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#595E57' }}
                />
                <input
                  type="text"
                  className="kvl-input"
                  style={{ paddingLeft: '32px' }}
                  placeholder="Search by title or slug…"
                  value={search}
                  onChange={(e) => {
                    setPage(1)
                    setSearch(e.target.value)
                  }}
                />
              </div>

              <select
                className="kvl-select"
                style={{ width: 'auto' }}
                value={statusFilter}
                onChange={(e) => {
                  setPage(1)
                  setStatusFilter(e.target.value)
                }}
              >
                <option value="">All Statuses</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>

              <select
                className="kvl-select"
                style={{ width: 'auto' }}
                value={categoryFilter}
                onChange={(e) => {
                  setPage(1)
                  setCategoryFilter(e.target.value)
                }}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className="kvl-select"
                style={{ width: 'auto' }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="updated_desc">Last Updated</option>
                <option value="published_desc">Newest Published</option>
                <option value="views_desc">Most Viewed</option>
                <option value="views_asc">Least Viewed</option>
              </select>
            </div>

            {/* Table */}
            <div className="kvl-card" style={{ padding: 0 }}>
              <div className="kvl-table-wrap">
                <table className="kvl-table">
                  <thead>
                    <tr>
                      <th>Story</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Published</th>
                      <th style={{ textAlign: 'right' }}>Views</th>
                      <th>Updated</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingPosts ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: '#595E57' }}>
                          Loading stories…
                        </td>
                      </tr>
                    ) : posts.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#595E57' }}>
                          No stories match your filters.
                        </td>
                      </tr>
                    ) : (
                      posts.map((post) => (
                        <tr key={post.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              {post.cover_image_url ? (
                                <img
                                  src={post.cover_image_url}
                                  alt={post.cover_image_alt || post.title}
                                  style={{ width: '48px', height: '36px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: '48px',
                                    height: '36px',
                                    borderRadius: '4px',
                                    background: '#E9E1D2',
                                    flexShrink: 0,
                                  }}
                                />
                              )}
                              <div>
                                <div style={{ fontWeight: 600, color: '#102C24' }}>{post.title}</div>
                                <div style={{ fontSize: '0.76rem', color: '#595E57' }}>/blog/{post.slug}</div>
                              </div>
                            </div>
                          </td>
                          <td>{post.category}</td>
                          <td>
                            <span className={`kvl-badge kvl-badge-${post.status.toLowerCase()}`}>
                              {post.status}
                            </span>
                          </td>
                          <td>{formatDate(post.published_at)}</td>
                          <td style={{ textAlign: 'right', fontWeight: 600 }}>
                            {(post.views_count || 0).toLocaleString()}
                          </td>
                          <td>{formatDate(post.updated_at)}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                              {post.status === 'Published' && (
                                <a
                                  href={`/blog/${post.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="kvl-btn kvl-btn-outline kvl-btn-sm"
                                  title="View live"
                                >
                                  <ExternalLink size={13} />
                                </a>
                              )}
                              <button
                                type="button"
                                className="kvl-btn kvl-btn-outline kvl-btn-sm"
                                onClick={() => openEditor(post.id)}
                                title="Edit"
                              >
                                <Edit3 size={13} />
                              </button>
                              {post.status !== 'Published' ? (
                                <button
                                  type="button"
                                  className="kvl-btn kvl-btn-primary kvl-btn-sm"
                                  onClick={() => handleStatusChange(post.id, 'Published')}
                                >
                                  Publish
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="kvl-btn kvl-btn-outline kvl-btn-sm"
                                  onClick={() => handleStatusChange(post.id, 'Draft')}
                                >
                                  Unpublish
                                </button>
                              )}
                              {post.status !== 'Archived' && (
                                <button
                                  type="button"
                                  className="kvl-btn kvl-btn-outline kvl-btn-sm"
                                  onClick={() => handleStatusChange(post.id, 'Archived')}
                                >
                                  Archive
                                </button>
                              )}
                              <button
                                type="button"
                                className="kvl-btn kvl-btn-danger kvl-btn-sm"
                                onClick={() => handleDelete(post.id, post.title)}
                                title="Delete"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 20px',
                    borderTop: '1px solid rgba(24, 61, 50, 0.08)',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', color: '#595E57' }}>
                    Page {page} of {totalPages}
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="kvl-btn kvl-btn-outline kvl-btn-sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className="kvl-btn kvl-btn-outline kvl-btn-sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
