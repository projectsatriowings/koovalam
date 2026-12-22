import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './SleepProgramPopup.module.css'

// Active promotional window: Dec 18, 2026 through Jan 20, 2027 (inclusive)
const PROMO_START_MS = new Date('2026-12-18T00:00:00+05:30').getTime()
const PROMO_END_MS = new Date('2027-01-20T23:59:59+05:30').getTime()

function isPromoActiveNow() {
  const now = Date.now()
  return now >= PROMO_START_MS && now <= PROMO_END_MS
}

function isInitialLoadOrReload() {
  if (typeof window === 'undefined') return false
  try {
    const navEntry = window.performance?.getEntriesByType?.('navigation')?.[0]
    const navType = navEntry?.type

    // Always show on explicit browser reload (F5 / Ctrl+R / Refresh)
    if (navType === 'reload') return true

    // Never re-show on browser back/forward navigation
    if (navType === 'back_forward') return false

    // For normal navigation, skip if coming from another page on the same site
    if (document.referrer) {
      const refOrigin = new URL(document.referrer).origin
      if (refOrigin === window.location.origin) return false
    }
  } catch { }
  return true
}

const POPUP_DELAY_MS = 5000

export default function SleepProgramPopup() {
  const [open, setOpen] = useState(false)
  const closeBtnRef = useRef(null)

  const dismiss = useCallback(() => {
    setOpen(false)
  }, [])

  useEffect(() => {
    if (!isPromoActiveNow() || !isInitialLoadOrReload()) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      if (isPromoActiveNow()) {
        setOpen(true)
      }
    }, POPUP_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        dismiss()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, dismiss])

  if (!open || !isPromoActiveNow()) {
    return null
  }

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss()
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Koovalam — Sleep Better. Live Better. 4-Day Online Program"
      >
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          aria-label="Close popup"
          onClick={dismiss}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <a
          href="/wellness"
          className={styles.posterLink}
          onClick={dismiss}
        >
          <img
            src="/images/sleep-program-popup.jpg"
            alt="Koovalam Sleep Better. Live Better. 4-Day Online Program — 22 to 25 January 2027, 8:00 PM to 8:45 PM, Program Investment ₹499 Only"
            className={styles.posterImg}
          />
        </a>

        <div className={styles.actionBar}>
          <a href="/wellness" className={styles.ctaBtn} onClick={dismiss}>
            <span>Explore Program</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
          <a
            href="https://wa.me/919496782296?text=Hello%20Koovalam%2C%20I%20would%20like%20to%20join%20the%20Sleep%20Better%2C%20Live%20Better%204-Day%20Online%20Program%20(22-25%20Jan%202027)."
            target="_blank"
            rel="noopener noreferrer"
            className={styles.waBtn}
            onClick={dismiss}
          >
            WhatsApp Us
          </a>
        </div>
      </div>
    </div>
  )
}
