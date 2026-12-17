import { LeafMark } from '../Logo.jsx'
import { wellnessExploreData } from '../../data/wellnessPageData.js'
import styles from './ExploreTimelineSection.module.css'

function TinyLeafIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 5C12.5 5.4 8 8.6 5.6 14.2c-.6 1.5-.9 3.1-1.1 4.8 1.7-.2 3.3-.5 4.8-1.1C14.9 15.5 18.1 11 19 5z"
        fill="rgba(128, 158, 99, 0.25)"
        stroke="#5c7b47"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 19.5L13 11"
        stroke="#5c7b47"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function ExploreTimelineSection() {
  return (
    <section className={styles.exploreSection} aria-labelledby="explore-heading">
      {/* Desktop Stage: Exact alignment with supplied 2:1 background artwork */}
      <div className={styles.desktopStage}>
        <div className={styles.desktopHeader}>
          <div className={styles.eyebrowRow}>
            <span className={styles.eyebrowRule} aria-hidden="true" />
            <span className={styles.eyebrowText}>{wellnessExploreData.eyebrow}</span>
            <span className={styles.eyebrowRule} aria-hidden="true" />
          </div>
          <h2 id="explore-heading" className={styles.heading}>
            {wellnessExploreData.heading}
          </h2>
        </div>

        {wellnessExploreData.days.map((item) => (
          <div key={item.day}>
            <div
              className={styles.dayBadge}
              style={{ left: `${item.badgeX}%`, top: '49.5%' }}
              aria-hidden="true"
            >
              <span className={styles.badgeWord}>Day</span>
              <span className={styles.badgeNum}>{item.dayNumber}</span>
            </div>

            <article
              className={styles.desktopCol}
              style={{ left: `${item.desktopX}%` }}
            >
              <h3 className={styles.dayTitle}>
                <span className="sr-only">{item.day}: </span>
                {item.title}
              </h3>
              <p className={styles.dayDesc}>{item.description}</p>
            </article>
          </div>
        ))}
      </div>

      {/* Tablet (2-col) & Mobile (vertical timeline) Stage */}
      <div className={styles.responsiveStage}>
        <div className={styles.responsiveWrap}>
          <div className={styles.responsiveHeader}>
            <div className={styles.eyebrowRow}>
              <span className={styles.eyebrowRule} aria-hidden="true" />
              <span className={styles.eyebrowText}>{wellnessExploreData.eyebrow}</span>
              <span className={styles.eyebrowRule} aria-hidden="true" />
            </div>
            <h2 className={styles.heading}>{wellnessExploreData.heading}</h2>
            <div className={styles.lotusDivider} aria-hidden="true">
              <span className={styles.lotusRule} />
              <LeafMark color="var(--deep-forest)" stemColor="var(--antique-brass)" size={20} />
              <span className={styles.lotusRule} />
            </div>
          </div>

          <div className={styles.responsiveGrid}>
            {wellnessExploreData.days.map((item, idx) => (
              <article key={item.day} className={styles.responsiveCard}>
                <div className={styles.mediaShell}>
                  <div className={styles.sageHalo} aria-hidden="true" />
                  <div className={styles.circleCrop}>
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className={styles.circleImg}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className={styles.responsiveBadge} aria-hidden="true">
                    <span className={styles.badgeWord}>Day</span>
                    <span className={styles.badgeNum}>{item.dayNumber}</span>
                  </div>
                </div>

                <h3 className={styles.responsiveTitle}>
                  <span className="sr-only">{item.day}: </span>
                  {item.title}
                </h3>
                <p className={styles.responsiveDesc}>{item.description}</p>

                {idx < wellnessExploreData.days.length - 1 && (
                  <div className={styles.mobileConnector} aria-hidden="true">
                    <span className={styles.connectorLine} />
                    <TinyLeafIcon />
                    <span className={styles.connectorLine} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>

        <svg
          className={styles.bottomWaves}
          viewBox="0 0 1200 64"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 30 C 260 6, 480 48, 760 22 C 940 6, 1080 34, 1200 20 L 1200 64 L 0 64 Z"
            fill="rgba(168, 186, 142, 0.42)"
          />
          <path
            d="M0 44 C 240 24, 520 56, 820 34 C 980 22, 1110 42, 1200 32 L 1200 64 L 0 64 Z"
            fill="rgba(116, 142, 92, 0.65)"
          />
        </svg>
      </div>
    </section>
  )
}
