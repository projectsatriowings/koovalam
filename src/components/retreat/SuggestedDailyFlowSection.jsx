import { useState } from 'react'
import { itineraryData } from '../../data/retreat.js'
import { LeafMark } from '../Logo.jsx'
import { track } from '../../lib/analytics.js'
import styles from './SuggestedDailyFlowSection.module.css'

const DAY_TAB_LABELS = {
  1: 'Arrival',
  2: 'Explore & Unwind',
  3: 'Culture & Connect',
  4: 'Rejuvenate',
}

const DAY_VISUALS = {
  1: {
    src: '/images/itinerary-day-1.jpg',
    alt: 'Warmly lit wooden and glass open-air retreat pavilion surrounded by lush palms',
    tag: 'DAY 01 · PAVILION',
    caption: 'Open-air forest pavilion for arrival, welcome ceremony & campfire.',
    quote: '“Arrive softly, lay down the hurry of the city, and let Wayanad hold you.”',
  },
  2: {
    src: '/images/itinerary-day-2.jpg',
    alt: 'Golden dawn breaking above a tranquil sea of clouds at Mylattumala in Wayanad',
    tag: 'DAY 02 · SUNRISE',
    caption: 'Mylattumala dawn meditation above the clouds, gentle yoga & Yoga Nidra.',
    quote: '“Above the morning mist, breath grows effortless and the mind clears.”',
  },
  3: {
    src: '/images/itinerary-day-3.jpg',
    alt: 'Makkiyad Meenmutty Waterfall cascading into a clear emerald forest pool',
    tag: 'DAY 03 · WATERFALL',
    caption: 'Tirunelli Temple visit, Makkiyad waterfall, heritage & campfire music.',
    quote: '“Ancient stone, living water, and shared song weave nature into memory.”',
  },
  4: {
    src: '/images/itinerary-day-4.jpg',
    alt: 'Lush green tea and coffee plantation hills beneath soft morning mist',
    tag: 'DAY 04 · PLANTATION',
    caption: 'Guided tea & coffee estate walk, closing circle & unhurried farewell.',
    quote: '“Carry this unhurried rhythm home — a steadier breath and calmer pace.”',
  },
}

function getActivityIconType(entry) {
  const act = entry.activity.toLowerCase()
  if (act.includes('sunrise') || act.includes('havan')) return 'sun'
  if (act.includes('tea') || act.includes('breakfast') || act.includes('lunch') || act.includes('dinner')) return 'cup'
  if (act.includes('yoga') || act.includes('pranayama') || act.includes('meditation') || act.includes('nidra')) return 'lotus'
  if (act.includes('lights off') || act.includes('campfire') || act.includes('music')) return 'moon'
  if (act.includes('temple') || act.includes('sightseeing') || act.includes('plantation')) return 'compass'
  return 'leaf'
}

function ActivityIcon({ type }) {
  if (type === 'sun') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    )
  }
  if (type === 'cup') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
        <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" />
        <path d="M6 2v3M10 2v3M14 2v3" />
      </svg>
    )
  }
  if (type === 'lotus') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4c2 3 3 5.8 3 8.5 0 2.2-1.3 3.5-3 3.5s-3-1.3-3-3.5C9 9.8 10 7 12 4z" />
        <path d="M12 16c-4 0-7.2-2.2-8.5-5.5 2.8-.3 5.4.8 7 3M12 16c4 0 7.2-2.2 8.5-5.5-2.8-.3-5.4.8-7 3" />
      </svg>
    )
  }
  if (type === 'moon') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    )
  }
  if (type === 'compass') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 18l5.5-9 3.5 5.5 2.5-3.5 6.5 7H3z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 5C12.5 5.4 8 8.6 5.6 14.2c-.6 1.5-.9 3.1-1.1 4.8 1.7-.2 3.3-.5 4.8-1.1C14.9 15.5 18.1 11 19 5z" />
      <path d="M4.5 19.5L13 11" />
    </svg>
  )
}

export default function SuggestedDailyFlowSection() {
  const [activeDay, setActiveDay] = useState(1)

  const currentDay =
    itineraryData.days.find((d) => d.day === activeDay) || itineraryData.days[0]
  const currentVisual = DAY_VISUALS[activeDay] || DAY_VISUALS[1]

  return (
    <section
      className={styles.itinerarySection}
      id="daily-flow"
      aria-label="Retreat Daily Itinerary"
    >
      <div className={styles.innerWrap}>
        {/* Top Band: Heading & Tabs on Left, Floating Reflection in Upper-Right Sky */}
        <div className={styles.topBand}>
          <header className={styles.headerBlock}>
            <div className={styles.eyebrow}>
              <LeafMark color="var(--antique-brass)" size={13} />
              <span>A JOURNEY OF WELLNESS</span>
            </div>
            <h1 className={styles.heading}>
              Suggested Daily <span className={styles.headingItalic}>Flow</span>
            </h1>
            <p className={styles.lede}>
              A calm sample schedule from morning to night balancing mindful practice,
              cultural discovery, and restful space.
            </p>

            <div className={styles.dayNav} role="tablist" aria-label="Retreat Days">
              {itineraryData.days.map((item) => {
                const isActive = activeDay === item.day
                const label = DAY_TAB_LABELS[item.day] || item.tabLabel
                return (
                  <button
                    key={item.day}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`day-panel-${item.day}`}
                    id={`day-tab-${item.day}`}
                    className={`${styles.dayTab} ${isActive ? styles.dayTabActive : ''}`}
                    onClick={() => {
                      setActiveDay(item.day)
                      track(`itinerary_tab_day_${item.day}`)
                    }}
                  >
                    <span className={styles.dayTabCode}>Day 0{item.day}</span>
                    <span className={styles.dayTabDash} aria-hidden="true">–</span>
                    <span className={styles.dayTabTitle}>{label}</span>
                  </button>
                )
              })}
            </div>
          </header>

          <aside className={styles.quoteCard} aria-label="Retreat Reflection">
            <div className={styles.quoteTop}>
              <span className={styles.scenicBadge}>{currentVisual.tag}</span>
              <span className={styles.quoteMark}>
                <LeafMark color="var(--antique-brass)" size={11} />
                <span>Reflection</span>
              </span>
            </div>
            <p className={styles.quoteText}>{currentVisual.quote}</p>
            <p className={styles.quoteCaption}>{currentVisual.caption}</p>
          </aside>
        </div>

        {/* Left Editorial Area (keeps right-side 4-photo collage unobstructed on desktop) */}
        <div
          key={currentDay.day}
          className={styles.contentArea}
          id={`day-panel-${currentDay.day}`}
          role="tabpanel"
          aria-labelledby={`day-tab-${currentDay.day}`}
        >
          <div className={styles.dayIntro}>
            <div className={styles.dayIntroMeta}>
              <span className={styles.timingPill}>{currentDay.timingNote}</span>
              <span className={styles.dayNumeral} aria-hidden="true">
                0{currentDay.day}
              </span>
            </div>
            <h2 className={styles.dayTitle}>{currentDay.title}</h2>
            <p className={styles.daySubtitle}>{currentDay.subtitle}</p>
            <p className={styles.dayNarrative}>{currentDay.narrative}</p>
          </div>

          <div>
            <div className={styles.timelineHeadingRow}>
              <span className={styles.timelineHeadingText}>Botanical Daily Flow</span>
              <span className={styles.timelineHeadingLine} aria-hidden="true" />
            </div>

            <div className={styles.botanicalGrid}>
              {currentDay.schedule.map((entry, idx) => (
                <div key={idx} className={styles.botanicalNode} title={entry.activity}>
                  <span className={styles.nodeIcon}>
                    <ActivityIcon type={getActivityIconType(entry)} />
                  </span>
                  <div className={styles.nodeBody}>
                    <span className={styles.nodeTime}>{entry.time}</span>
                    <h3 className={styles.nodeTitle}>{entry.activity}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.highlightsStrip}>
            <h3 className={styles.highlightsTitle}>Key Highlights</h3>
            <ul className={styles.highlightsList}>
              {(currentDay.featuredPills || []).map((pill, i) => (
                <li key={i} className={styles.highlightItem}>
                  <span className={styles.highlightLeaf} aria-hidden="true">
                    <LeafMark color="var(--warm-ivory)" stemColor="#d8c08b" size={13} />
                  </span>
                  <span>{pill}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile/Tablet active day photo */}
          <div className={styles.mobilePhotoCard}>
            <img
              src={currentVisual.src}
              alt={currentVisual.alt}
              className={styles.mobilePhotoImg}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
