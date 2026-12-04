import { useEffect, useState } from 'react'
import { LeafMark } from './Logo.jsx'

const FEATURED_BLOGS = [
  {
    id: 'art-bilva',
    title: 'The Wisdom of the Sacred Bilva Tree: Balancing Sharira, Manas & Atman',
    category: 'Ayurveda & Symbolism',
    readTime: '6 min read',
    image: '/images/bilva-leaves.webp',
    snippet:
      'The Bilva leaf’s three joined leaflets symbolize body, mind, and spirit. Caring for all three in equal measure brings steady peace and radiant vitality.',
  },
  {
    id: 'art-nature',
    title: 'Finding Silence in the Mist: Healing Digital Fatigue in Wayanad',
    category: 'Wayanad & Nature',
    readTime: '5 min read',
    image: '/images/tea-plantation-walk.jpg',
    snippet:
      'Constant alerts and screens tire our nervous system. A gentle sanctuary stay in Wayanad invites you to step onto misty trails and rediscover mental calm.',
  },
  {
    id: 'art-breath',
    title: 'The Power of Gentle Breathing: Why Slow Pranayama Calms the Modern Heart',
    category: 'Mindfulness & Breath',
    readTime: '4 min read',
    image: '/images/practice-pranayama.webp',
    snippet:
      'Authentic yoga starts in the cadence of the breath. Three classical pranayama flows that settle the vagus nerve and anchor the racing mind.',
  },
]

export default function BlogsSection() {
  const [blogs, setBlogs] = useState(FEATURED_BLOGS)

  useEffect(() => {
    let active = true
    fetch('/api/blogs?limit=3')
      .then((r) => r.json())
      .then((json) => {
        if (active && json.success && Array.isArray(json.posts) && json.posts.length > 0) {
          setBlogs(
            json.posts.map((p) => ({
              id: p.id,
              slug: p.slug,
              title: p.title,
              category: p.category,
              readTime: 'Journal Story',
              image: p.cover_image_url || '/images/bilva-leaves.webp',
              snippet: p.excerpt,
            }))
          )
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="section-home-blogs" id="blogs" aria-label="The Koovalam Journal — Articles and Reflections">
      <div className="wrap">
        {/* Section Header */}
        <div className="section-head-travel text-center">
          <div className="travel-eyebrow">
            <LeafMark color="var(--antique-brass)" size={13} />
            <span>THE KOOVALAM JOURNAL</span>
          </div>
          <h3 className="travel-heading">
            Stories of Stillness, <br className="hide-mobile" />
            <span className="serif-italic">Nature &amp; Mindful Living</span>
          </h3>
          <p className="travel-lede">
            Essays and reflections from our sanctuary in Wayanad — exploring Ayurvedic wisdom, gentle breathwork, and conscious living.
          </p>
        </div>

        {/* 3-Card Grid */}
        <div className="home-blogs-grid">
          {blogs.map((blog) => (
            <article key={blog.id} className="home-blog-card">
              <a
                href={blog.slug ? `/blog/${blog.slug}` : '/blogs'}
                className="home-blog-link"
                aria-label={`Read ${blog.title}`}
              >
                <div className="home-blog-media">
                  <img src={blog.image} alt={blog.title} title={blog.title} width="500" height="320" loading="lazy" />
                  <span className="home-blog-badge">{blog.category}</span>
                  <span className="home-blog-read-tag">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    {blog.readTime}
                  </span>
                </div>
                <div className="home-blog-content">
                  <div className="home-blog-meta">
                    <span className="meta-source">Koovalam Sanctuary</span>
                    <span className="meta-dot">&bull;</span>
                    <span className="meta-edition">Issue No. 01</span>
                  </div>
                  <h4 className="home-blog-title">{blog.title}</h4>
                  <p className="home-blog-snippet">{blog.snippet}</p>
                  <div className="home-blog-cta">
                    <span className="btn-read-text">Read Full Story</span>
                    <span className="read-arrow-circle" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </div>
                </div>
              </a>
            </article>
          ))}
        </div>

        {/* View All Button */}
        <div className="home-blogs-footer text-center">
          <a href="/blogs.html" className="btn btn-secondary btn-view-all-blogs">
            <span>Explore All 7 Journal Stories</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
