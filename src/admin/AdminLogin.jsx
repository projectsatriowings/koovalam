import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { LeafMark } from '../components/Logo.jsx'
import './admin.css'

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid credentials')
        return
      }
      if (onSuccess) {
        onSuccess(data.user)
      } else {
        window.location.href = '/admin'
      }
    } catch {
      setError('Unable to reach server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="kvl-admin-shell"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(160deg, #102C24 0%, #183D32 55%, #102C24 100%)',
      }}
    >
      <div
        className="kvl-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '36px 32px',
          background: '#F7F4EC',
          borderColor: 'rgba(161, 132, 77, 0.45)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <LeafMark color="#A1844D" size={18} />
            <span
              style={{
                fontFamily: 'var(--font-brand, Cinzel, serif)',
                fontSize: '1.1rem',
                letterSpacing: '0.16em',
                fontWeight: 700,
                color: '#102C24',
              }}
            >
              KOOVALAM
            </span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-head, Cormorant Garamond, serif)',
              fontSize: '1.9rem',
              fontWeight: 600,
              color: '#102C24',
              margin: '0 0 6px',
            }}
          >
            Journal Administration
          </h1>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#595E57' }}>
            Sign in to manage stories, SEO, and readership analytics.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              background: '#FDF2F2',
              border: '1px solid rgba(158, 42, 43, 0.3)',
              color: '#9E2A2B',
              padding: '10px 14px',
              borderRadius: '6px',
              fontSize: '0.85rem',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="kvl-field">
            <label className="kvl-label" htmlFor="admin-email">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              className="kvl-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@koovalam.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="kvl-field" style={{ marginBottom: '22px' }}>
            <label className="kvl-label" htmlFor="admin-password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="kvl-input"
                style={{ paddingRight: '42px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  padding: '4px',
                  cursor: 'pointer',
                  color: '#595E57',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="kvl-btn kvl-btn-primary"
            style={{ width: '100%', padding: '12px' }}
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <a
            href="/"
            style={{
              fontSize: '0.82rem',
              color: '#595E57',
              textDecoration: 'none',
            }}
          >
            &larr; Return to Koovalam Website
          </a>
        </div>
      </div>
    </div>
  )
}
