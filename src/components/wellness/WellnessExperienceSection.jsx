import {
  wellnessDifferenceData,
  wellnessEligibilityData,
  wellnessDetailsData,
} from '../../data/wellnessPageData.js'
import styles from './WellnessExperienceSection.module.css'

const PEBBLE_POSITIONS = [
  { left: '17.15%', top: '35.3%' },
  { left: '28.00%', top: '36.2%' },
  { left: '38.50%', top: '39.1%' },
  { left: '20.85%', top: '53.8%' },
  { left: '31.85%', top: '56.0%' },
  { left: '42.85%', top: '57.0%' },
]

const DETAIL_POSITIONS = [
  { left: '32.75%', top: '89.0%' },
  { left: '48.16%', top: '90.1%' },
  { left: '63.92%', top: '87.4%' },
  { left: '80.74%', top: '87.4%' },
]

function PebbleIcon({ index }) {
  if (index === 0) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.5 14.5A6.5 6.5 0 0 1 9.5 7.5a6.5 6.5 0 1 0 7 7z" />
        <path d="M15 5h3l-3 3h3" />
      </svg>
    )
  }
  if (index === 1) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="6" r="2" />
        <path d="M7 18c1.5-3 3.2-5 5-5s3.5 2 5 5" />
        <path d="M6 17h12" />
      </svg>
    )
  }
  if (index === 2) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 15c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1 4 0" />
        <path d="M4 18c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1 4 0" />
        <path d="M14 7h3l-3 3h3" />
      </svg>
    )
  }
  if (index === 3) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="11" r="5" />
        <path d="M9 19v-2M15 19v-2M12 3v2" />
      </svg>
    )
  }
  if (index === 4) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 18c-3-2.5-4.5-5.5-4.5-8.5 1.8.8 3.3 2.1 4.5 3.8 1.2-1.7 2.7-3 4.5-3.8 0 3-1.5 6-4.5 8.5z" />
        <path d="M12 18c0-4 0-8 0-11" />
      </svg>
    )
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11l8-6 8 6v8H4z" />
      <path d="M9 19v-5h6v5" />
    </svg>
  )
}

function StationIcon({ type }) {
  if (type === 'calendar') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    )
  }
  if (type === 'clock') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15.5 14" />
      </svg>
    )
  }
  if (type === 'video') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="5" width="15" height="14" rx="2" />
        <polygon points="17 9 22 6 22 18 17 15" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 5C12.5 5.4 8 8.6 5.6 14.2c-.6 1.5-.9 3.1-1.1 4.8 1.7-.2 3.3-.5 4.8-1.1C14.9 15.5 18.1 11 19 5z" />
      <path d="M4.5 19.5L13 11" />
    </svg>
  )
}

export default function WellnessExperienceSection() {
  return (
    <section
      className={styles.experienceSection}
      aria-label="Programme Highlights, Eligibility and Details"
    >
      {/* Desktop Stage: Exact alignment with supplied 2855x1408 background artwork */}
      <div className={styles.desktopStage}>
        <h2 className={styles.diffHeading}>
          What Makes This
          <br />
          Programme Different?
        </h2>

        {wellnessDifferenceData.items.map((item, idx) => (
          <p
            key={idx}
            className={styles.pebbleLabel}
            style={PEBBLE_POSITIONS[idx]}
          >
            {item}
          </p>
        ))}

        <article className={styles.peachCard}>
          <h2 className={styles.joinHeading}>{wellnessEligibilityData.heading}</h2>
          <p className={styles.joinBody}>{wellnessEligibilityData.description}</p>
        </article>

        <div className={styles.terracottaPill}>
          <p className={styles.terracottaText}>{wellnessEligibilityData.note}</p>
        </div>

        <h2 className={styles.detailsHeading}>
          Programme
          <br />
          Details
        </h2>

        {wellnessDetailsData.items.map((detail, idx) => (
          <div
            key={detail.label}
            className={styles.detailStation}
            style={DETAIL_POSITIONS[idx]}
          >
            <span className={styles.detailLabel}>{detail.label}:</span>
            <span className={styles.detailValue}>{detail.value}</span>
          </div>
        ))}
      </div>

      {/* Tablet & Mobile Responsive Stage */}
      <div className={styles.responsiveStage}>
        <div className={styles.responsiveTop}>
          <h2 className={styles.responsiveHeading}>
            {wellnessDifferenceData.heading}
          </h2>

          <div className={styles.pebblesGrid}>
            {wellnessDifferenceData.items.map((item, idx) => (
              <div key={idx} className={styles.pebbleCard}>
                <span className={styles.pebbleCardIcon}>
                  <PebbleIcon index={idx} />
                </span>
                <p className={styles.pebbleCardText}>{item}</p>
              </div>
            ))}
          </div>

          <div className={styles.joinShowcase}>
            <article className={styles.joinBox}>
              <h2 className={styles.joinBoxHeading}>
                {wellnessEligibilityData.heading}
              </h2>
              <p className={styles.joinBoxText}>
                {wellnessEligibilityData.description}
              </p>
              <div className={styles.joinBoxPill}>
                {wellnessEligibilityData.note}
              </div>
            </article>

            <div className={styles.archFrame}>
              <img
                src={wellnessEligibilityData.image}
                alt={wellnessEligibilityData.imageAlt}
                className={styles.archImage}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        <svg
          className={styles.waveDivider}
          viewBox="0 0 1200 36"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wellnessWaveGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c6a66a" />
              <stop offset="55%" stopColor="#d7c5a3" />
              <stop offset="100%" stopColor="#c98769" />
            </linearGradient>
          </defs>
          <path
            d="M0 18 C 300 2, 600 34, 900 14 C 1050 4, 1140 16, 1200 22 L 1200 36 L 0 36 Z"
            fill="#f2ede0"
          />
          <path
            d="M0 18 C 300 2, 600 34, 900 14 C 1050 4, 1140 16, 1200 22"
            fill="none"
            stroke="url(#wellnessWaveGrad)"
            strokeWidth="3"
          />
        </svg>

        <div className={styles.responsiveDetailsBand}>
          <div className={styles.responsiveDetailsInner}>
            <h2 className={styles.responsiveDetailsTitle}>
              {wellnessDetailsData.heading}
            </h2>
            <div className={styles.responsiveDetailsGrid}>
              {wellnessDetailsData.items.map((detail) => (
                <div key={detail.label} className={styles.responsiveDetailCard}>
                  <span className={styles.responsiveDetailIcon}>
                    <StationIcon type={detail.icon} />
                  </span>
                  <div>
                    <span className={styles.responsiveDetailLabel}>
                      {detail.label}:
                    </span>
                    <span className={styles.responsiveDetailValue}>
                      {detail.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
