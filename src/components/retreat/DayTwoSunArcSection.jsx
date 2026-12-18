import styles from './DayTwoSunArcSection.module.css'

const STOPS = [
  {
    left: '4.5%',
    height: 382,
    time: '5:00',
    italic: false,
    range: 'TO 7:00 AM',
    title: 'Sunrise experience & meditation',
    desc: 'Mylattumala, above the sea of clouds.',
    delay: 0.15,
  },
  {
    left: '18%',
    height: 292,
    time: '7:00',
    italic: false,
    range: 'TO 7:45 AM',
    title: 'Freshen up',
    desc: '',
    delay: 0.3,
  },
  {
    left: '31%',
    height: 410,
    time: '8:00',
    italic: false,
    range: 'TO 9:00 AM',
    title: 'Breakfast',
    desc: '',
    delay: 0.45,
  },
  {
    left: '44.5%',
    height: 326,
    time: '10:00',
    italic: false,
    range: 'TO 11:30 AM',
    title: 'Gentle yoga',
    desc: '',
    delay: 0.6,
  },
  {
    left: '58%',
    height: 256,
    time: 'Later',
    italic: true,
    range: 'TODAY',
    title: 'Karma yoga',
    desc: '',
    delay: 0.75,
  },
  {
    left: '71.5%',
    height: 368,
    time: 'Evening',
    italic: true,
    range: '',
    title: 'Pranayama, Havan & dinner',
    desc: 'Breathwork, sacred fire ritual, supper.',
    delay: 0.9,
  },
  {
    left: '85%',
    height: 294,
    time: 'Night',
    italic: true,
    range: '',
    title: 'Wind down',
    desc: 'Before lights off at 10:30 PM.',
    delay: 1.05,
  },
]

const CLOUD_PUFFS = [
  { cx: 50, cy: 66, r: 44 },
  { cx: 118, cy: 58, r: 52 },
  { cx: 195, cy: 66, r: 46 },
  { cx: 270, cy: 64, r: 42 },
  { cx: 348, cy: 62, r: 48 },
  { cx: 432, cy: 58, r: 54 },
  { cx: 520, cy: 66, r: 44 },
  { cx: 605, cy: 60, r: 50 },
  { cx: 690, cy: 64, r: 46 },
  { cx: 775, cy: 56, r: 52 },
  { cx: 865, cy: 62, r: 46 },
  { cx: 950, cy: 58, r: 50 },
  { cx: 1035, cy: 64, r: 44 },
  { cx: 1120, cy: 56, r: 52 },
  { cx: 1190, cy: 66, r: 44 },
]

export default function DayTwoSunArcSection() {
  return (
    <section className={styles.section} aria-labelledby="day-two-heading">
      <div className={styles.container}>
        {/* Header (Exact Day 02 Content) */}
        <header className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.eyebrow}>DAY 02 · SUNRISE · FULL RETREAT</p>
            <h2 id="day-two-heading" className={styles.title}>
              Mylattumala Sunrise, Mindfulness &amp; Sacred Practices
            </h2>
            <p className={styles.dateLine}>Jan 23 · 5:00 AM to 10:30 PM</p>
            <p className={styles.quote}>
              “Above the morning mist, breath grows effortless and the mind clears.”
            </p>
          </div>
          <div className={styles.decorNumeral} aria-hidden="true">
            02
          </div>
        </header>

        {/* Light Sunbeam & Staggered Stems Panel */}
        <div className={styles.panelScroll}>
          <div className={styles.panelInner}>
            <div className={styles.raysLayer} aria-hidden="true" />
            <div className={styles.risingSun} aria-hidden="true" />

            {/* Soft Drifting Horizon Clouds */}
            <svg
              className={styles.cloudsSvg}
              viewBox="0 0 1200 92"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {CLOUD_PUFFS.map((puff, i) => (
                <circle
                  key={i}
                  cx={puff.cx}
                  cy={puff.cy}
                  r={puff.r}
                  fill={i % 2 === 0 ? 'rgba(184, 204, 190, 0.16)' : 'rgba(130, 160, 142, 0.14)'}
                />
              ))}
            </svg>

            {/* Staggered Vertical Timeline Stems */}
            <div className={styles.stemsLayer}>
              {STOPS.map((stop, idx) => (
                <article
                  key={idx}
                  className={styles.stopCol}
                  style={{ left: stop.left, height: `${stop.height}px` }}
                >
                  <span
                    className={styles.stemLine}
                    aria-hidden="true"
                    style={{ animationDelay: `${stop.delay}s` }}
                  />
                  <span
                    className={styles.stemDot}
                    aria-hidden="true"
                    style={{ animationDelay: `${(stop.delay + 0.35).toFixed(2)}s` }}
                  >
                    <span
                      className={styles.dotPulse}
                      style={{ animationDelay: `${idx * 0.45}s` }}
                    />
                  </span>

                  <div
                    className={styles.stopCopy}
                    style={{ animationDelay: `${(stop.delay + 0.42).toFixed(2)}s` }}
                  >
                    <span
                      className={`${styles.stopTime} ${
                        stop.italic ? styles.stopTimeItalic : ''
                      }`}
                    >
                      {stop.time}
                    </span>
                    {stop.range && (
                      <span className={styles.stopRange}>{stop.range}</span>
                    )}
                    <h3 className={styles.stopTitle}>{stop.title}</h3>
                    {stop.desc && <p className={styles.stopDesc}>{stop.desc}</p>}
                  </div>
                </article>
              ))}
            </div>

            {/* Horizon Tick Marks */}
            <svg
              className={styles.ticksSvg}
              viewBox="0 0 1200 16"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {Array.from({ length: 42 }).map((_, i) => (
                <line
                  key={i}
                  x1={24 + i * 28}
                  y1="4"
                  x2={24 + i * 28}
                  y2={i % 3 === 0 ? '14' : '10'}
                  stroke="rgba(224, 185, 106, 0.52)"
                  strokeWidth="1"
                />
              ))}
            </svg>

            {/* Dark Forest-Green Ground Strip */}
            <div className={styles.horizonBand} aria-hidden="true">
              <span className={styles.horizonLabel}>5:00 AM · SUNRISE</span>
              <span className={styles.horizonLabel}>10:30 PM · LIGHTS OFF</span>
            </div>
          </div>
        </div>

        <p className={styles.scrollHint} aria-hidden="true">
          Swipe or scroll sideways →
        </p>

        {/* Mobile Vertical List */}
        <div className={styles.mobileList}>
          {STOPS.map((stop, idx) => (
            <article key={idx} className={styles.mobileCard}>
              <div className={styles.mobileTimeCol}>
                <span
                  className={`${styles.mobileTime} ${
                    stop.italic ? styles.stopTimeItalic : ''
                  }`}
                >
                  {stop.time}
                </span>
                {stop.range && (
                  <span className={styles.mobileRange}>{stop.range}</span>
                )}
              </div>
              <div className={styles.mobileBody}>
                <h3 className={styles.mobileTitle}>{stop.title}</h3>
                {stop.desc && <p className={styles.mobileDesc}>{stop.desc}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
