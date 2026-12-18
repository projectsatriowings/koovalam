import { LeafMark } from '../Logo.jsx'
import styles from './RetreatHeroSection.module.css'

export default function RetreatHeroSection({ onOpenEnquiry }) {
  return (
    <section className={styles.retreatHero} aria-labelledby="retreat-hero-heading">
      <div className={styles.innerWrap}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>
            <LeafMark color="var(--antique-brass)" size={13} />
            <span>KOOVALAM RETREAT · WAYANAD, KERALA</span>
          </p>

          <h1 id="retreat-hero-heading" className={styles.title}>
            <span className={styles.titleLine}>THE KOOVALAM</span>
            <span className={styles.titleLine}>RETREAT</span>
          </h1>

          <p className={styles.subtitle}>Rooted in Nature. Connected to Soul.</p>

          <div className={styles.botanicalRule} aria-hidden="true">
            <span className={styles.ruleLine} />
            <LeafMark color="var(--deep-forest)" stemColor="var(--antique-brass)" size={18} />
            <span className={styles.ruleLine} />
          </div>

          <p className={styles.outlook}>
            Four unhurried days amidst Wayanad’s misty hills — uniting gentle classical yoga,
            pranayama, Yoga Nidra, sacred temple heritage, rainforest waterfalls, and guided
            plantation walks into a calm sanctuary of holistic renewal.
          </p>

          <div className={styles.metaRow} aria-label="Retreat Overview">
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Dates</span>
              <span className={styles.metaValue}>Jan 22 – 25, 2027</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Duration</span>
              <span className={styles.metaValue}>4 Days / 3 Nights</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Venue</span>
              <span className={styles.metaValue}>Oxyfarm Resorts</span>
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={(e) => onOpenEnquiry?.(e.currentTarget)}
            >
              <span>Enquire Now</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
