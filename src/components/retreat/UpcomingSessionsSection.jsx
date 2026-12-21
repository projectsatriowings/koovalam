import { buildWhatsAppLink, site } from '../../config/site.js'
import styles from './UpcomingSessionsSection.module.css'

const ENQUIRE_WHATSAPP_URL = buildWhatsAppLink(
  'Hi Team, I would like to enquire about the 22–25 January 2027 Wellness Retreat in Wayanad, Kerala.'
)

const ENQUIRE_MARCH_WHATSAPP_URL = buildWhatsAppLink(
  'Hi Team, I would like to enquire about the 16–19 March 2027 Wellness Retreat at Hamarapur, Maharashtra.'
)

const NOTIFY_WHATSAPP_URL = buildWhatsAppLink(
  'Hi Team, please notify me when new dates for upcoming retreats are announced.'
)

export default function UpcomingSessionsSection() {
  return (
    <section className={styles.section} aria-labelledby="upcoming-sessions-heading">
      <div className={styles.container}>
        <header className={styles.header}>
          <h2 id="upcoming-sessions-heading" className={styles.title}>
            Upcoming sessions
          </h2>
          <p className={styles.subtitle}>
            More retreats are being planned. Dates will appear here as soon as they are fixed.
          </p>
        </header>

        <div className={styles.cardsGrid}>
          {/* Card 1: Active Booking */}
          <article className={`${styles.cardBase} ${styles.cardActive}`}>
            <span className={styles.pill}>Booking open</span>
            <h3 className={styles.activeDate}>22–25 January 2027</h3>
            <p className={styles.activeLocation}>Wayanad, Kerala</p>
            <a
              href={ENQUIRE_WHATSAPP_URL || '/contact'}
              target={ENQUIRE_WHATSAPP_URL ? '_blank' : undefined}
              rel={ENQUIRE_WHATSAPP_URL ? 'noopener noreferrer' : undefined}
              className={styles.enquireBtn}
            >
              Enquire now
            </a>
          </article>

          {/* Card 2: Upcoming Retreat */}
          <article className={`${styles.cardBase} ${styles.cardActive}`}>
            <span className={styles.pill}>Upcoming</span>
            <h3 className={styles.activeDate}>16–19 March 2027</h3>
            <p className={styles.activeLocation}>Hamarapur, Maharashtra</p>
            <a
              href={ENQUIRE_MARCH_WHATSAPP_URL || '/contact'}
              target={ENQUIRE_MARCH_WHATSAPP_URL ? '_blank' : undefined}
              rel={ENQUIRE_MARCH_WHATSAPP_URL ? 'noopener noreferrer' : undefined}
              className={styles.enquireBtn}
            >
              Enquire now
            </a>
          </article>

          {/* Card 3: Coming Soon Placeholder */}
          <article className={`${styles.cardBase} ${styles.cardPlaceholder}`}>
            <span className={styles.pill}>Coming soon</span>
            <div className={styles.placeholderBody}>
              <h3 className={styles.tbaHeading}>Dates to be announced</h3>
              <div className={styles.skeletonStack} aria-hidden="true">
                <span className={`${styles.skeletonBar} ${styles.skeletonLong}`} />
                <span className={`${styles.skeletonBar} ${styles.skeletonShort}`} />
              </div>
            </div>
          </article>
        </div>

        <div className={styles.bottomRow}>
          <a
            href={NOTIFY_WHATSAPP_URL || '/contact'}
            target={NOTIFY_WHATSAPP_URL ? '_blank' : undefined}
            rel={NOTIFY_WHATSAPP_URL ? 'noopener noreferrer' : undefined}
            className={styles.notifyBtn}
          >
            Get notified on WhatsApp
          </a>
          <p className={styles.emailNote}>
            or email{' '}
            <a href={`mailto:${site.email}`} className={styles.emailLink}>
              {site.email}
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
