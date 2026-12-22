import styles from './DayOneTrailSection.module.css'

const TRAIL_PATH =
  'M 18 232 C 52 204, 78 185, 110 185 C 170 185, 230 260, 290 260 C 350 260, 410 178, 470 178 C 530 178, 590 272, 650 272 C 710 272, 770 196, 830 196 C 890 196, 932 274, 985 274 C 1020 274, 1044 252, 1062 236'

const STOPS = [
  {
    x: 110,
    y: 185,
    pos: 'above',
    time: '2:30 – 4:00 PM',
    title: 'Guest arrival, check-in & settling in',
    delay: '0s',
  },
  {
    x: 290,
    y: 260,
    pos: 'below',
    time: '4:30 – 5:30 PM',
    title: 'Tea break',
    delay: '0.5s',
  },
  {
    x: 470,
    y: 178,
    pos: 'above',
    time: '6:00 – 7:30 PM',
    title: 'Welcome ceremony',
    delay: '1s',
  },
  {
    x: 650,
    y: 272,
    pos: 'below',
    time: '7:45 – 8:30 PM',
    title: 'Dinner',
    delay: '1.5s',
  },
  {
    x: 830,
    y: 196,
    pos: 'above',
    time: '8:45 – 10:00 PM',
    title: 'Campfire & guest self-introduction',
    delay: '2s',
  },
  {
    x: 985,
    y: 274,
    pos: 'below',
    time: '10:30 PM',
    title: 'Lights off',
    delay: '2.5s',
  },
]

const FIREFLIES = [
  { left: '51%', top: '16%', size: 2.5, delay: '0.2s', dur: '3.6s' },
  { left: '55%', top: '34%', size: 2, delay: '1.1s', dur: '4.4s' },
  { left: '58%', top: '58%', size: 3, delay: '0.7s', dur: '3.9s' },
  { left: '61%', top: '22%', size: 2, delay: '2.3s', dur: '4.8s' },
  { left: '63%', top: '71%', size: 2.5, delay: '1.6s', dur: '3.4s' },
  { left: '66%', top: '13%', size: 3.5, delay: '0.4s', dur: '4.2s' },
  { left: '68%', top: '46%', size: 2, delay: '2.8s', dur: '3.7s' },
  { left: '70%', top: '63%', size: 2.5, delay: '1.9s', dur: '4.5s' },
  { left: '72%', top: '28%', size: 2, delay: '0.9s', dur: '3.3s' },
  { left: '74%', top: '51%', size: 3, delay: '2.1s', dur: '4.1s' },
  { left: '76%', top: '17%', size: 2.5, delay: '1.4s', dur: '3.8s' },
  { left: '78%', top: '74%', size: 2, delay: '0.5s', dur: '4.7s' },
  { left: '80%', top: '37%', size: 2.5, delay: '2.6s', dur: '3.5s' },
  { left: '82%', top: '11%', size: 2, delay: '1.8s', dur: '4.3s' },
  { left: '84%', top: '60%', size: 3, delay: '0.3s', dur: '4.0s' },
  { left: '86%', top: '25%', size: 2, delay: '2.9s', dur: '3.6s' },
  { left: '88%', top: '47%', size: 2.5, delay: '1.2s', dur: '4.6s' },
  { left: '89%', top: '14%', size: 3, delay: '2.4s', dur: '3.9s' },
  { left: '91%', top: '32%', size: 2, delay: '0.6s', dur: '4.2s' },
  { left: '92%', top: '67%', size: 2.5, delay: '1.7s', dur: '3.4s' },
  { left: '94%', top: '21%', size: 2, delay: '2.2s', dur: '4.5s' },
  { left: '95%', top: '54%', size: 3, delay: '0.8s', dur: '3.7s' },
  { left: '96%', top: '40%', size: 2, delay: '1.5s', dur: '4.1s' },
  { left: '97%', top: '18%', size: 2.5, delay: '2.7s', dur: '3.8s' },
  { left: '53%', top: '69%', size: 2, delay: '1.3s', dur: '4.3s' },
]

export default function DayOneTrailSection() {
  return (
    <section className={styles.section} aria-labelledby="day-one-heading">
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.eyebrow}>DAY 01 · PAVILION · ARRIVAL DAY</p>
            <h2 id="day-one-heading" className={styles.heading}>
              Arrival &amp; Welcome
            </h2>
            <p className={styles.dateLine}>Jan 22 · 2:30 PM to 10:30 PM</p>
            <p className={styles.quote}>
              “Arrive softly, lay down the hurry of the city, and let Wayanad hold you.”
            </p>
          </div>
          <div className={styles.decorNumeral} aria-hidden="true">
            01
          </div>
        </header>

        <div className={styles.panelScroll}>
          <div className={styles.panelInner}>
            {/* Twinkling Fireflies in Night Half */}
            {FIREFLIES.map((f, idx) => (
              <span
                key={idx}
                className={styles.firefly}
                aria-hidden="true"
                style={{
                  left: f.left,
                  top: f.top,
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  animationDelay: f.delay,
                  animationDuration: f.dur,
                }}
              />
            ))}

            <div className={styles.trailStage}>
              {/* Winding Dashed Gold Trail */}
              <svg
                className={styles.trailSvg}
                viewBox="0 0 1080 430"
                aria-hidden="true"
              >
                <path className={styles.trailPath} d={TRAIL_PATH} />
              </svg>

              {/* Traveling Sunset-to-Moon Orb */}
              <div className={styles.orb} aria-hidden="true" />

              {/* Six Stops Along the Trail */}
              {STOPS.map((stop, idx) => (
                <div
                  key={idx}
                  className={`${styles.stop} ${
                    stop.pos === 'above' ? styles.stopAbove : styles.stopBelow
                  }`}
                  style={{ left: `${stop.x}px`, top: `${stop.y}px` }}
                >
                  <div className={styles.bud} aria-hidden="true">
                    <span
                      className={styles.budPulse}
                      style={{ animationDelay: stop.delay }}
                    />
                    <svg
                      className={styles.leafSvg}
                      viewBox="0 0 24 24"
                      fill="none"
                      style={{ animationDelay: stop.delay }}
                    >
                      <path
                        d="M4 20C5 11 10 5 20 4C19 14 13 19 4 20Z"
                        fill="#7FB08E"
                        fillOpacity="0.88"
                      />
                      <path
                        d="M4 20C9 15 14 10 19 5"
                        stroke="#2E5A44"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className={styles.stopText}>
                    <span className={styles.stopTime}>{stop.time}</span>
                    <h3 className={styles.stopTitle}>{stop.title}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Drifting Mist & Rolling Hill Silhouettes */}
            <div className={styles.mistLayer} aria-hidden="true" />
            <div className={styles.hillsLayer} aria-hidden="true">
              <svg
                className={styles.hillBack}
                viewBox="0 0 1200 100"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 58 C 180 28, 360 72, 560 44 C 760 18, 960 68, 1200 36 L 1200 100 L 0 100 Z"
                  fill="rgba(31, 61, 51, 0.56)"
                />
              </svg>
              <svg
                className={styles.hillFront}
                viewBox="0 0 1200 80"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 44 C 220 68, 420 20, 660 48 C 880 72, 1060 28, 1200 42 L 1200 80 L 0 80 Z"
                  fill="rgba(20, 35, 29, 0.72)"
                />
              </svg>
            </div>
          </div>
        </div>

        <p className={styles.scrollHint} aria-hidden="true">
          Swipe or scroll sideways →
        </p>

        {/* Mobile Vertical Trail */}
        <div className={styles.mobileTrail}>
          <ol className={styles.mobileTrailList}>
            {STOPS.map((stop, idx) => (
              <li key={idx} className={styles.mobileTrailItem}>
                <div className={styles.mobileMarkerCol} aria-hidden="true">
                  <span className={styles.mobileBud}>
                    <span
                      className={styles.budPulse}
                      style={{ animationDelay: stop.delay }}
                    />
                  </span>
                </div>
                <div className={styles.mobileStopBody}>
                  <span className={styles.stopTime}>{stop.time}</span>
                  <h3 className={styles.mobileStopTitle}>{stop.title}</h3>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
