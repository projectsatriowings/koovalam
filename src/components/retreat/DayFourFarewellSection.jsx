import styles from './DayFourFarewellSection.module.css'

const DAY_FOUR_SCHEDULE = [
  {
    title: 'Guided plantation walk',
    note: 'Tea, pepper and coffee estates.',
    time: '5:30 – 7:30 AM',
    icon: 'check',
  },
  {
    title: 'Breakfast',
    note: '',
    time: '8:00 – 9:00 AM',
    icon: 'check',
  },
  {
    title: 'Pranayama & meditation',
    note: '',
    time: '9:30 – 10:30 AM',
    icon: 'check',
  },
  {
    title: 'Closing circle & reflection',
    note: '',
    time: '11:00 AM – 12:00 PM',
    icon: 'check',
  },
  {
    title: 'Check-out',
    note: '',
    time: '12:30 PM',
    icon: 'check',
  },
  {
    title: 'Farewell lunch & pack-up',
    note: '',
    time: 'AFTERNOON',
    icon: 'check',
  },
  {
    title: 'Departure',
    note: '',
    time: '2:00 PM ONWARDS',
    icon: 'arrow',
  },
]

export default function DayFourFarewellSection() {
  return (
    <section className={styles.section} aria-labelledby="day-four-heading">
      <div className={styles.container}>
        <div className={styles.decorNumeral} aria-hidden="true">
          04
        </div>

        <header className={styles.header}>
          {/* Semicircular Morning-to-Afternoon Sun Arc */}
          <div className={styles.arcWidget} aria-hidden="true">
            <svg className={styles.arcSvg} viewBox="0 0 210 112">
              <line className={styles.arcBase} x1="8" y1="104" x2="202" y2="104" />
              <path
                className={styles.arcSemi}
                d="M 18 104 A 87 87 0 0 1 192 104"
              />
              <circle
                className={styles.arcSunHalo}
                cx="105"
                cy="17"
                r="14"
                style={{ transformOrigin: '105px 17px' }}
              />
              <circle className={styles.arcSunCore} cx="105" cy="17" r="7" />
            </svg>
            <div className={styles.arcTimes}>
              <span>5:30 AM</span>
              <span>2:00 PM</span>
            </div>
          </div>

          <div className={styles.headerText}>
            <p className={styles.eyebrow}>DAY 04 · PLANTATION · FAREWELL DAY</p>
            <h2 id="day-four-heading" className={styles.heading}>
              Plantation Walk, Reflection &amp; Farewell
            </h2>
            <p className={styles.dateLine}>Jan 25 · 5:30 AM to 2:00 PM onwards</p>
            <p className={styles.quote}>
              “Carry this unhurried rhythm home — a steadier breath and calmer pace.”
            </p>
          </div>
        </header>

        <div className={styles.scrollWrap}>
          <ul className={styles.scheduleList}>
            {DAY_FOUR_SCHEDULE.map((item, idx) => (
              <li key={idx} className={styles.scheduleItem}>
                <span className={styles.itemTime}>{item.time}</span>
                <span className={styles.iconCircle} aria-hidden="true">
                  {item.icon === 'arrow' ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  ) : (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                {item.note && <p className={styles.itemNote}>{item.note}</p>}
              </li>
            ))}
          </ul>
        </div>

        <p className={styles.scrollHint} aria-hidden="true">
          Swipe or scroll sideways →
        </p>
      </div>
    </section>
  )
}
