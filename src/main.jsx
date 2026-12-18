import React, { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'

const AdminLogin = lazy(() => import('./admin/AdminLogin.jsx'))
const AdminDashboard = lazy(() => import('./admin/AdminDashboard.jsx'))
const PublicBlogsPage = lazy(() => import('./pages/PublicBlogsPage.jsx'))
const PublicBlogDetailPage = lazy(() => import('./pages/PublicBlogDetailPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const WellnessPage = lazy(() => import('./pages/WellnessPage.jsx'))
const RetreatPage = lazy(() => import('./pages/RetreatPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))

function RootRouter() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/about' || path === '/about-us') {
    return <AboutPage />
  }
  if (path === '/wellness' || path === '/wellness-programme') {
    return <WellnessPage />
  }
  if (path === '/retreat' || path === '/retreats') {
    return <RetreatPage />
  }
  if (path === '/contact' || path === '/contact-us') {
    return <ContactPage />
  }
  if (path === '/admin/login') {
    return <AdminLogin />
  }
  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminDashboard />
  }
  if (path === '/blogs') {
    return <PublicBlogsPage />
  }
  const blogMatch = path.match(/^\/blog\/([a-z0-9-]+)$/)
  if (blogMatch) {
    return <PublicBlogDetailPage slug={blogMatch[1]} />
  }

  return <App />
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<div style={{ padding: '48px', textAlign: 'center' }}>Loading…</div>}>
      <RootRouter />
    </Suspense>
  </React.StrictMode>
)
