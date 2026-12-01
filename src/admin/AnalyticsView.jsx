import { useCallback, useEffect, useState } from 'react'
import { Search } from 'lucide-react'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function AnalyticsView({ onEditBlog }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState('30d')
  const [granularity, setGranularity] = useState('day')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('views_desc')

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ range, granularity, sort })
      if (search) params.set('search', search)
      if (range === 'custom' && fromDate && toDate) {
        params.set('from', fromDate)
        params.set('to', toDate)
      }
      const res = await fetch(`/api/admin/analytics?${params.toString()}`)
      const json = await res.json()
      if (json.success) {
        setData(json)
      }
    } catch (err) {
      console.error('Analytics load error:', err)
    } finally {
      setLoading(false)
    }
  }, [range, granularity, fromDate, toDate, search, sort])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  const overview = data?.overview || {
    total_published: 0,
    total_drafts: 0,
    total_views: 0,
    views_today: 0,
    views_this_month: 0,
    most_viewed_blog: null,
  }
  const series = data?.series || []
  const maxViews = Math.max(1, ...series.map((s) => s.views))

  return (
    <div>
      <div className="kvl-page-head">
        <div>
          <h1 className="kvl-page-title">Journal Overview &amp; Analytics</h1>
          <p className="kvl-page-sub">
            Internal readership metrics recorded server-side (distinct from Google Analytics).
          </p>
        </div>
      </div>

      {/* 6 Stat Cards */}
      <div className="kvl-stats-grid">
        <div className="kvl-stat-card">
          <span className="kvl-stat-label">Published Blogs</span>
          <span className="kvl-stat-value">{overview.total_published}</span>
          <span className="kvl-stat-sub">Live on website</span>
        </div>
        <div className="kvl-stat-card">
          <span className="kvl-stat-label">Total Views</span>
          <span className="kvl-stat-value">{overview.total_views.toLocaleString()}</span>
          <span className="kvl-stat-sub">All-time recorded</span>
        </div>
        <div className="kvl-stat-card">
          <span className="kvl-stat-label">Views Today</span>
          <span className="kvl-stat-value">{overview.views_today.toLocaleString()}</span>
          <span className="kvl-stat-sub">Since midnight</span>
        </div>
        <div className="kvl-stat-card">
          <span className="kvl-stat-label">Views This Month</span>
          <span className="kvl-stat-value">{overview.views_this_month.toLocaleString()}</span>
          <span className="kvl-stat-sub">Current calendar month</span>
        </div>
        <div className="kvl-stat-card">
          <span className="kvl-stat-label">Most Viewed</span>
          <span className="kvl-stat-value">
            {overview.most_viewed_blog ? overview.most_viewed_blog.views.toLocaleString() : '0'}
          </span>
          <span className="kvl-stat-sub" title={overview.most_viewed_blog?.title || ''}>
            {overview.most_viewed_blog ? overview.most_viewed_blog.title : 'No views yet'}
          </span>
        </div>
        <div className="kvl-stat-card">
          <span className="kvl-stat-label">Draft Blogs</span>
          <span className="kvl-stat-value">{overview.total_drafts}</span>
          <span className="kvl-stat-sub">Unpublished drafts</span>
        </div>
      </div>

      {/* Views Over Time Chart */}
      <div className="kvl-card" style={{ marginBottom: '24px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-head, Cormorant Garamond, serif)',
              fontSize: '1.35rem',
              margin: 0,
              color: '#102C24',
            }}
          >
            Blog Views Over Time
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <select
              className="kvl-select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
              value={granularity}
              onChange={(e) => setGranularity(e.target.value)}
              aria-label="Chart granularity"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>

            <select
              className="kvl-select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
              value={range}
              onChange={(e) => setRange(e.target.value)}
              aria-label="Date range"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="custom">Custom range</option>
            </select>

            {range === 'custom' && (
              <>
                <input
                  type="date"
                  className="kvl-input"
                  style={{ width: 'auto', padding: '5px 8px', fontSize: '0.82rem' }}
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
                <input
                  type="date"
                  className="kvl-input"
                  style={{ width: 'auto', padding: '5px 8px', fontSize: '0.82rem' }}
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </>
            )}
          </div>
        </div>

        {loading ? (
          <p style={{ color: '#595E57', fontSize: '0.9rem', padding: '32px 0', textAlign: 'center' }}>
            Loading readership data…
          </p>
        ) : series.length === 0 ? (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: '#595E57' }}>
            No recorded blog views in this period yet.
          </div>
        ) : (
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg
              viewBox={`0 0 ${Math.max(600, series.length * 42)} 200`}
              style={{ width: '100%', minWidth: '480px', height: '200px', display: 'block' }}
              role="img"
              aria-label="Blog views over time chart"
            >
              {series.map((point, idx) => {
                const barW = 24
                const gap = 16
                const x = idx * (barW + gap) + 12
                const h = Math.max(4, Math.round((point.views / maxViews) * 145))
                const y = 165 - h
                const label = new Date(point.date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })
                return (
                  <g key={point.date}>
                    <rect x={x} y={y} width={barW} height={h} rx="4" fill="#183D32" />
                    <text
                      x={x + barW / 2}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#595E57"
                    >
                      {point.views}
                    </text>
                    <text
                      x={x + barW / 2}
                      y={185}
                      textAnchor="middle"
                      fontSize="9"
                      fill="#595E57"
                    >
                      {label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Top Performing Blogs */}
      <div className="kvl-card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-head, Cormorant Garamond, serif)',
              fontSize: '1.35rem',
              margin: 0,
              color: '#102C24',
            }}
          >
            Top Performing Blogs
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#595E57' }}
              />
              <input
                type="text"
                className="kvl-input"
                style={{ paddingLeft: '30px', width: '200px', fontSize: '0.84rem' }}
                placeholder="Search title…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="kvl-select"
              style={{ width: 'auto', fontSize: '0.84rem' }}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort top blogs"
            >
              <option value="views_desc">Most viewed</option>
              <option value="published_desc">Recently published</option>
              <option value="views_asc">Least viewed</option>
            </select>
          </div>
        </div>

        <div className="kvl-table-wrap">
          <table className="kvl-table">
            <thead>
              <tr>
                <th>Blog</th>
                <th style={{ textAlign: 'right' }}>Views</th>
                <th>Published Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data?.top_posts || []).length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#595E57', padding: '28px' }}>
                    No blog posts found.
                  </td>
                </tr>
              ) : (
                data.top_posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => onEditBlog(post.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          font: 'inherit',
                          fontWeight: 600,
                          color: '#102C24',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        {post.title}
                      </button>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      {post.views.toLocaleString()}
                    </td>
                    <td>{formatDate(post.published_at)}</td>
                    <td>
                      <span className={`kvl-badge kvl-badge-${post.status.toLowerCase()}`}>
                        {post.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
