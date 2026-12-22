import { useEffect, useState, useRef, useCallback } from 'react'
import Logo from './Logo.jsx'
import { InstagramIcon, FacebookIcon } from './SocialIcons.jsx'
import { track } from '../lib/analytics.js'

export default function Header({
  onOpenEnquiry,
  forceSolid = false,
  transparentHero = false,
  darkLogo = false,
  navItems = null,
  activeNavId = null,
}) {
  const isHome = typeof window === 'undefined' || window.location.pathname === '/'
  const usesTransparentHero = !forceSolid && (isHome || transparentHero)
  const [solid, setSolid] = useState(!usesTransparentHero)
  const [open, setOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(activeNavId || '')

  const menuBtnRef = useRef(null)
  const drawerRef = useRef(null)
  const closeBtnRef = useRef(null)
  const prevOpenRef = useRef(open)

  // Primary multipage & section navigation: Home, About, Wellness, Retreat, Blogs, Contact
  const prefix = isHome ? '' : '/'
  const links = navItems || [
    { href: '/', id: 'home', label: 'Home' },
    { href: '/about', id: 'about', label: 'About' },
    { href: '/wellness', id: 'wellness', label: 'Wellness' },
    { href: '/retreat', id: 'retreat', label: 'Retreat' },
    { href: '/blogs', id: 'blogs', label: 'Blogs' },
    { href: '/contact', id: 'contact', label: 'Contact' },
  ]

  // Track header solid state on scroll
  useEffect(() => {
    if (!usesTransparentHero) {
      setSolid(true)
      return
    }
    const onScroll = () => {
      setSolid(window.scrollY > 40)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [usesTransparentHero])

  // Active section scroll spy + URL hash sync on scroll (homepage only)
  useEffect(() => {
    if (activeNavId !== null) {
      setActiveSection(activeNavId)
      return
    }
    if (!isHome) {
      setActiveSection('blogs')
      return
    }
    const sectionIds = []
    let ticking = false

    const updateActiveSection = (syncUrl) => {
      const elements = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean)

      if (elements.length === 0) return

      if (window.scrollY < 180) {
        setActiveSection('home')
        if (syncUrl && window.location.hash) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
        }
        return
      }

      const offset = 180
      let currentId = 'home'
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= offset) {
          currentId = el.id
        }
      }

      setActiveSection(currentId)
      if (syncUrl) {
        const nextHash = currentId ? `#${currentId}` : ''
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, '', nextHash || (window.location.pathname + window.location.search))
        }
      }
    }

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveSection(true)
          ticking = false
        })
        ticking = true
      }
    }

    updateActiveSection(false)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome, activeNavId])

  // Lock body scroll and prevent background interaction when mobile menu is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      document.body.dataset.navOpen = 'true'
    } else {
      document.body.style.overflow = ''
      delete document.body.dataset.navOpen
    }
    return () => {
      document.body.style.overflow = ''
      delete document.body.dataset.navOpen
    }
  }, [open])

  // Focus trap and keyboard handling inside mobile drawer
  useEffect(() => {
    if (!open) return

    // Focus close button when drawer opens
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus()
    }, 60)

    const handleKeyDown = (e) => {
      // Escape key closes drawer
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        return
      }

      // Tab key focus trap
      if (e.key === 'Tab') {
        if (!drawerRef.current) return
        const focusable = drawerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  // Restore focus to menu button trigger when drawer closes
  useEffect(() => {
    if (prevOpenRef.current && !open) {
      menuBtnRef.current?.focus()
    }
    prevOpenRef.current = open
  }, [open])

  // Auto-close drawer if window is resized past 960px breakpoint
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 960 && open) {
        setOpen(false)
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open])

  const closeDrawer = useCallback(() => {
    setOpen(false)
  }, [])

  const isLight = !solid && !open

  return (
    <header className={`header ${solid ? 'header-solid' : 'header-transparent'} ${open ? 'nav-open' : ''}`}>
      {/* Backdrop overlay for mobile drawer */}
      <div
        className={`nav-backdrop ${open ? 'visible nav-backdrop-visible' : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <div className="wrap">
        <a
          href={isHome ? '#top' : '/'}
          aria-label="Koovalam — Return to top"
          className="header-logo-link"
          onClick={() => {
            if (open) closeDrawer()
          }}
        >
          <Logo light={isLight && !darkLogo} size={60} className="header-logo" />
        </a>

        {/* Primary Navigation / Mobile Drawer */}
        <nav
          ref={drawerRef}
          id="mobile-navigation-drawer"
          className={`header-nav ${open ? 'open nav-open' : ''}`}
          aria-label="Primary Navigation"
          role={open ? 'dialog' : undefined}
          aria-modal={open ? 'true' : undefined}
          aria-hidden={!open && typeof window !== 'undefined' && window.innerWidth <= 960 ? true : undefined}
        >
          <div className="mobile-nav-header">
            <div className="mobile-nav-brand">
              <span className="mobile-nav-tag">Kerala · Spiritual Wellness</span>
              <span className="mobile-nav-subtag">Rooted in Nature · Connected to Soul</span>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              className="menu-close-btn mobile-close-btn"
              aria-label="Close navigation menu"
              onClick={closeDrawer}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="header-nav-list" role="list">
            {links.map(({ href, id, label }) => {
              const isActive = activeSection === id
              return (
                <a
                  key={href}
                  href={href}
                  className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={closeDrawer}
                >
                  <span className="nav-link-text">{label}</span>
                </a>
              )
            })}
          </div>

          <div className="mobile-nav-footer">
            <button
              type="button"
              className="btn btn-primary btn-mobile-enquire"
              onClick={() => {
                closeDrawer()
                track('cta_enquire_mobile_menu')
                onOpenEnquiry?.(menuBtnRef.current)
              }}
            >
              Enquire Now
            </button>
            <div className="mobile-nav-brand-footer">
              <p className="mobile-nav-note">Rooted in Nature. Connected to Soul.</p>
              <div className="mobile-nav-socials" style={{ display: 'flex', gap: '14px', justifyContent: 'center', margin: '12px 0' }}>
                <a
                  href="https://www.instagram.com/_koovalam_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn footer-social-btn-instagram"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', transition: 'transform 0.2s' }}
                  aria-label="Koovalam on Instagram"
                  title="Follow Koovalam on Instagram"
                >
                  <InstagramIcon size={34} />
                </a>
                <a
                  href="https://www.facebook.com/profile.php?id=61596928650585"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn footer-social-btn-facebook"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', transition: 'transform 0.2s' }}
                  aria-label="Koovalam on Facebook"
                  title="Follow Koovalam on Facebook"
                >
                  <FacebookIcon size={34} />
                </a>
              </div>
              <span className="mobile-nav-location">Wayanad, Kerala</span>
            </div>
          </div>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`btn ${isLight ? 'btn-outline' : 'btn-primary'} header-cta`}
            onClick={(e) => {
              track('cta_enquire_header')
              onOpenEnquiry?.(e.currentTarget)
            }}
          >
            Enquire Now
          </button>
          <button
            ref={menuBtnRef}
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="mobile-navigation-drawer"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen(!open)}
          >
            <span className="menu-btn-bar" />
            <span className="menu-btn-bar" />
          </button>
        </div>
      </div>
    </header>
  )
}
