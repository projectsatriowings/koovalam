import { useEffect, useState } from 'react'
import DOMPurify from 'dompurify'
import { ArrowLeft, Eye, Save, Upload, X } from 'lucide-react'
import RichTextEditor from './RichTextEditor.jsx'

function toSlug(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const CATEGORIES = [
  'Ayurveda & Symbolism',
  'Wayanad & Nature',
  'Mindfulness & Breath',
  'Spiritual Wellness',
  'Retreat Stories',
]

export default function BlogEditor({ blogId, onBack, onSaved }) {
  const isNew = !blogId
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [slugManual, setSlugManual] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    cover_image_url: '',
    cover_image_alt: '',
    category: CATEGORIES[0],
    author: 'Koovalam Sanctuary',
    status: 'Draft',
    featured: false,
    seo_title: '',
    seo_description: '',
  })

  useEffect(() => {
    if (isNew) {
      const draft = localStorage.getItem('koovalam_blog_draft_new')
      if (draft) {
        try {
          setForm((prev) => ({ ...prev, ...JSON.parse(draft) }))
        } catch {}
      }
      return
    }

    let active = true
    ;(async () => {
      try {
        const res = await fetch(`/api/admin/blogs/${blogId}`)
        const json = await res.json()
        if (active && json.success && json.post) {
          setForm({
            title: json.post.title || '',
            slug: json.post.slug || '',
            excerpt: json.post.excerpt || '',
            content: json.post.content || '',
            cover_image_url: json.post.cover_image_url || '',
            cover_image_alt: json.post.cover_image_alt || '',
            category: json.post.category || CATEGORIES[0],
            author: json.post.author || 'Koovalam Sanctuary',
            status: json.post.status || 'Draft',
            featured: Boolean(json.post.featured),
            seo_title: json.post.seo_title || '',
            seo_description: json.post.seo_description || '',
          })
          setSlugManual(true)
        } else if (active) {
          setError(json.error || 'Failed to load blog post')
        }
      } catch {
        if (active) setError('Failed to load blog post')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [blogId, isNew])

  // Autosave new draft to localStorage
  useEffect(() => {
    if (!dirty || !isNew) return
    const timer = setTimeout(() => {
      localStorage.setItem('koovalam_blog_draft_new', JSON.stringify(form))
    }, 800)
    return () => clearTimeout(timer)
  }, [form, dirty, isNew])

  // Unsaved changes browser warning
  useEffect(() => {
    if (!dirty) return
    const handler = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  function updateField(key, val) {
    setDirty(true)
    setError('')
    setForm((prev) => {
      const next = { ...prev, [key]: val }
      if (key === 'title' && !slugManual) {
        next.slug = toSlug(val)
      }
      return next
    })
  }

  async function uploadImageFile(file) {
    setUploading(true)
    setError('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          data: dataUrl,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setError(json.error || 'Image upload failed')
        return null
      }
      return json.url
    } catch {
      setError('Image upload failed')
      return null
    } finally {
      setUploading(false)
    }
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await uploadImageFile(file)
    if (url) {
      updateField('cover_image_url', url)
    }
    e.target.value = ''
  }

  async function handleSave(targetStatus) {
    setError('')
    setNotice('')
    if (!form.title.trim()) {
      setError('Blog title is required.')
      return
    }
    if (!form.slug.trim()) {
      setError('URL slug is required.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        ...form,
        status: targetStatus || form.status,
      }
      const res = await fetch(isNew ? '/api/admin/blogs' : `/api/admin/blogs/${blogId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setError(json.error || 'Failed to save blog post')
        return
      }
      if (isNew) {
        localStorage.removeItem('koovalam_blog_draft_new')
      }
      setDirty(false)
      setNotice('Saved successfully.')
      if (onSaved) onSaved(json.post)
    } catch {
      setError('Network error while saving.')
    } finally {
      setSaving(false)
    }
  }

  function handleBackClick() {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) {
      return
    }
    onBack()
  }

  if (loading) {
    return <p style={{ padding: '40px', textAlign: 'center', color: '#595E57' }}>Loading editor…</p>
  }

  const seoPreviewTitle = form.seo_title || form.title || 'Your Blog Title — Koovalam'
  const seoPreviewDesc =
    form.seo_description || form.excerpt || 'Meta description preview will appear here.'

  return (
    <div>
      <div className="kvl-page-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button type="button" className="kvl-btn kvl-btn-outline kvl-btn-sm" onClick={handleBackClick}>
            <ArrowLeft size={15} /> Back
          </button>
          <div>
            <h1 className="kvl-page-title" style={{ fontSize: '1.6rem' }}>
              {isNew ? 'Write New Story' : 'Edit Story'}
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            className="kvl-btn kvl-btn-outline"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={15} /> Preview
          </button>
          <button
            type="button"
            className="kvl-btn kvl-btn-outline"
            disabled={saving}
            onClick={() => handleSave('Draft')}
          >
            <Save size={15} /> Save Draft
          </button>
          <button
            type="button"
            className="kvl-btn kvl-btn-primary"
            disabled={saving}
            onClick={() => handleSave('Published')}
          >
            {saving ? 'Saving…' : form.status === 'Published' ? 'Update Published' : 'Publish'}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            background: '#FDF2F2',
            border: '1px solid rgba(158, 42, 43, 0.3)',
            color: '#9E2A2B',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
          }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          style={{
            background: 'rgba(24, 61, 50, 0.08)',
            border: '1px solid rgba(24, 61, 50, 0.25)',
            color: '#183D32',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
          }}
        >
          {notice}
        </div>
      )}

      <div className="kvl-editor-grid">
        {/* Main Column */}
        <div className="kvl-card">
          <div className="kvl-field">
            <label className="kvl-label" htmlFor="blog-title">
              Title *
            </label>
            <input
              id="blog-title"
              type="text"
              className="kvl-input"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g., The Wisdom of the Sacred Bilva Tree"
            />
          </div>

          <div className="kvl-field">
            <label className="kvl-label" htmlFor="blog-slug">
              URL Slug *
            </label>
            <input
              id="blog-slug"
              type="text"
              className="kvl-input"
              value={form.slug}
              onChange={(e) => {
                setSlugManual(true)
                updateField('slug', toSlug(e.target.value))
              }}
              placeholder="sacred-bilva-tree-wisdom"
            />
            <span style={{ fontSize: '0.78rem', color: '#595E57' }}>
              Public URL: /blog/{form.slug || 'your-slug'}
            </span>
          </div>

          <div className="kvl-field">
            <label className="kvl-label" htmlFor="blog-excerpt">
              Short Excerpt
            </label>
            <textarea
              id="blog-excerpt"
              className="kvl-textarea"
              rows={3}
              value={form.excerpt}
              onChange={(e) => updateField('excerpt', e.target.value)}
              placeholder="A brief 1–2 sentence summary for cards and previews…"
            />
          </div>

          <div className="kvl-field" style={{ marginBottom: 0 }}>
            <label className="kvl-label">Content</label>
            <RichTextEditor
              value={form.content}
              onChange={(html) => updateField('content', html)}
              onUploadImage={uploadImageFile}
            />
          </div>
        </div>

        {/* Sidebar Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Publishing & Taxonomy */}
          <div className="kvl-card">
            <h3 style={{ margin: '0 0 14px', fontSize: '1rem', color: '#102C24' }}>
              Publishing &amp; Details
            </h3>

            <div className="kvl-field">
              <label className="kvl-label" htmlFor="blog-status">
                Status
              </label>
              <select
                id="blog-status"
                className="kvl-select"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div className="kvl-field">
              <label className="kvl-label" htmlFor="blog-category">
                Category
              </label>
              <select
                id="blog-category"
                className="kvl-select"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="kvl-field">
              <label className="kvl-label" htmlFor="blog-author">
                Author
              </label>
              <input
                id="blog-author"
                type="text"
                className="kvl-input"
                value={form.author}
                onChange={(e) => updateField('author', e.target.value)}
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => updateField('featured', e.target.checked)}
              />
              Feature this story on homepage &amp; journal
            </label>
          </div>

          {/* Cover Image */}
          <div className="kvl-card">
            <h3 style={{ margin: '0 0 14px', fontSize: '1rem', color: '#102C24' }}>
              Cover Image
            </h3>

            {form.cover_image_url && (
              <div style={{ marginBottom: '12px', position: 'relative' }}>
                <img
                  src={form.cover_image_url}
                  alt={form.cover_image_alt || 'Cover preview'}
                  style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '6px' }}
                />
              </div>
            )}

            <label className="kvl-btn kvl-btn-outline kvl-btn-sm" style={{ width: '100%', marginBottom: '12px' }}>
              <Upload size={14} /> {uploading ? 'Uploading…' : form.cover_image_url ? 'Replace Image' : 'Upload Cover Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={handleCoverUpload}
                disabled={uploading}
              />
            </label>

            <div className="kvl-field" style={{ marginBottom: 0 }}>
              <label className="kvl-label" htmlFor="cover-alt">
                Image Alt Text
              </label>
              <input
                id="cover-alt"
                type="text"
                className="kvl-input"
                value={form.cover_image_alt}
                onChange={(e) => updateField('cover_image_alt', e.target.value)}
                placeholder="Describe the image for accessibility & SEO"
              />
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="kvl-card">
            <h3 style={{ margin: '0 0 14px', fontSize: '1rem', color: '#102C24' }}>
              SEO Metadata
            </h3>

            <div className="kvl-field">
              <label className="kvl-label" htmlFor="seo-title">
                SEO Title
              </label>
              <input
                id="seo-title"
                type="text"
                className="kvl-input"
                value={form.seo_title}
                onChange={(e) => updateField('seo_title', e.target.value)}
                placeholder="Defaults to blog title"
              />
            </div>

            <div className="kvl-field">
              <label className="kvl-label" htmlFor="seo-desc">
                Meta Description
              </label>
              <textarea
                id="seo-desc"
                className="kvl-textarea"
                rows={3}
                value={form.seo_description}
                onChange={(e) => updateField('seo_description', e.target.value)}
                placeholder="Defaults to excerpt"
              />
            </div>

            <div
              style={{
                background: '#FAF8F3',
                border: '1px solid rgba(161, 132, 77, 0.2)',
                borderRadius: '6px',
                padding: '10px 12px',
                fontSize: '0.8rem',
              }}
            >
              <div style={{ color: '#183D32', fontWeight: 600, marginBottom: '2px' }}>
                {seoPreviewTitle}
              </div>
              <div style={{ color: '#006621', fontSize: '0.74rem', marginBottom: '4px' }}>
                https://koovalam.com/blog/{form.slug || 'your-slug'}
              </div>
              <div style={{ color: '#595E57', lineHeight: 1.4 }}>{seoPreviewDesc}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(16, 44, 36, 0.65)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            style={{
              background: '#F7F4EC',
              borderRadius: '12px',
              maxWidth: '760px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '32px',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#FFFFFF',
                border: '1px solid rgba(24, 61, 50, 0.2)',
                borderRadius: '50%',
                width: '34px',
                height: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Close preview"
            >
              <X size={16} />
            </button>

            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#A1844D', marginBottom: '8px' }}>
              {form.category} &bull; Preview (Not Counted in Analytics)
            </div>
            <h2 style={{ fontFamily: 'var(--font-head, Cormorant Garamond, serif)', fontSize: '2.2rem', color: '#102C24', margin: '0 0 12px' }}>
              {form.title || 'Untitled Story'}
            </h2>
            {form.cover_image_url && (
              <img
                src={form.cover_image_url}
                alt={form.cover_image_alt || form.title}
                style={{ width: '100%', maxHeight: '340px', objectFit: 'cover', borderRadius: '8px', marginBottom: '20px' }}
              />
            )}
            <div
              className="kvl-rte-body"
              style={{ padding: 0 }}
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.content || '<p>No content yet.</p>') }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
