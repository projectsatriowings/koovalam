import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import AboutFooter from '../components/AboutFooter.jsx'
import EnquiryModal from '../components/form/EnquiryModal.jsx'
import SleepProgramPopup from '../components/SleepProgramPopup.jsx'
import { LeafMark } from '../components/Logo.jsx'
import SleepDayNightSection from '../components/wellness/SleepDayNightSection.jsx'
import ExploreTimelineSection from '../components/wellness/ExploreTimelineSection.jsx'
import WellnessExperienceSection from '../components/wellness/WellnessExperienceSection.jsx'
import {
  wellnessNavItems,
  wellnessHeroData,
  wellnessClosingCtaData,
} from '../data/wellnessPageData.js'
import styles from './WellnessPage.module.css'

export default function WellnessPage() {
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const returnFocusRef = useRef(null)

  const openEnquiryModal = useCallback((triggerEl) => {
    if (triggerEl) {
      returnFocusRef.current = triggerEl
    }
    setEnquiryOpen(true)
  }, [])

  const closeEnquiryModal = useCallback(() => {
    setEnquiryOpen(false)
  }, [])

  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Wellness Programme — Sleep Better, Live Better | Koovalam'
    window.scrollTo(0, 0)
    return () => {
      document.title = prevTitle
    }
  }, [])

  const handleExploreProgramme = useCallback((e) => {
    e.preventDefault()
    const target = document.getElementById('programme')
    if (!target) return
    const headerH =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 84
    const top = target.getBoundingClientRect().top + window.pageYOffset - headerH
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }, [])

  return (
    <div className={styles.wellnessPage}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <div className={styles.wellnessNavWrap}>
        <Header
          transparentHero
          darkLogo
          navItems={wellnessNavItems}
          activeNavId="wellness"
          onOpenEnquiry={openEnquiryModal}
        />
      </div>

      <main id="main">
        {/* SECTION 1 — WELLNESS HERO SECTION */}
        <section className={styles.hero} aria-labelledby="wellness-hero-heading">
          <div className={styles.heroMedia} aria-hidden="true">
            <img
              src={wellnessHeroData.image}
              alt={wellnessHeroData.imageAlt}
              className={styles.heroImage}
              fetchPriority="high"
              decoding="async"
            />
            <div className={styles.heroOverlay} />
          </div>

          <div className={`${styles.wellnessWrap} ${styles.heroInner}`}>
            <div className={styles.heroContent}>
              <p className={styles.heroLabel}>{wellnessHeroData.label}</p>

              <h1 id="wellness-hero-heading" className={styles.heroTitle}>
                <span className={styles.heroTitleLine}>{wellnessHeroData.headingLine1}</span>
                <span className={styles.heroTitleLine}>{wellnessHeroData.headingLine2}</span>
              </h1>

              <p className={styles.heroSupportBadge}>{wellnessHeroData.supportingHeading}</p>

              <p className={styles.heroTagline}>{wellnessHeroData.tagline}</p>

              <div className={styles.heroBotanical} aria-hidden="true">
                <span className={styles.heroBotanicalLine} />
                <LeafMark color="var(--deep-forest)" stemColor="var(--antique-brass)" size={20} />
                <span className={styles.heroBotanicalLine} />
              </div>

              <p className={styles.heroDesc}>{wellnessHeroData.description}</p>

              <div className={styles.heroActions}>
                <a
                  href={wellnessHeroData.primaryCta.href}
                  className={styles.heroPrimaryBtn}
                  onClick={handleExploreProgramme}
                >
                  <span>{wellnessHeroData.primaryCta.label}</span>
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
                </a>

                <button
                  type="button"
                  className={styles.heroSecondaryBtn}
                  onClick={(e) => openEnquiryModal(e.currentTarget)}
                >
                  <span>{wellnessHeroData.secondaryCta.label}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — INTERACTIVE DAY TO NIGHT PROGRAMME OVERVIEW */}
        <SleepDayNightSection />

        {/* SECTION 3 — WHAT WILL YOU EXPLORE? */}
        <ExploreTimelineSection />

        {/* SECTION 4 & 5 — WHAT MAKES IT DIFFERENT, WHO CAN JOIN & PROGRAMME DETAILS */}
        <WellnessExperienceSection />

        {/* SECTION 6 — CLOSING CTA */}
        <section
          className={styles.closingSection}
          style={{ backgroundImage: `url(${wellnessClosingCtaData.image})` }}
          aria-labelledby="wellness-closing-heading"
        >
          <div className={styles.closingOverlay} aria-hidden="true" />
          <div className={`${styles.wellnessWrap} ${styles.closingInner}`}>
            <h2 id="wellness-closing-heading" className={styles.closingHeading}>
              {wellnessClosingCtaData.heading}
            </h2>
            {wellnessClosingCtaData.paragraphs.map((text, idx) => (
              <p key={idx} className={styles.closingText}>
                {text}
              </p>
            ))}
            <button
              type="button"
              className={styles.closingCtaBtn}
              onClick={(e) => openEnquiryModal(e.currentTarget)}
            >
              <span>{wellnessClosingCtaData.ctaLabel}</span>
              <span aria-hidden="true">›</span>
            </button>
          </div>
          <div className={styles.closingFooterBand}>
            <div className={styles.wellnessWrap}>
              <div className={styles.closingTaglineRow}>
                <span className={styles.closingTaglineRule} aria-hidden="true" />
                <p className={styles.closingTagline}>{wellnessClosingCtaData.footerTagline}</p>
                <span className={styles.closingTaglineRule} aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <AboutFooter onOpenEnquiry={openEnquiryModal} />

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={closeEnquiryModal}
        returnFocusRef={returnFocusRef}
      />
      <SleepProgramPopup />
    </div>
  )
}
