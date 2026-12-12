import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import AboutFooter from '../components/AboutFooter.jsx'
import EnquiryModal from '../components/form/EnquiryModal.jsx'
import Reveal from '../components/Reveal.jsx'
import { LeafMark } from '../components/Logo.jsx'
import {
  aboutNavItems,
  aboutHeroData,
  ourVisionData,
  ourApproachData,
  wellnessExperiencesData,
  ourProgrammesData,
  ourBeliefData,
  closingCtaData,
} from '../data/aboutPageData.js'
import styles from './AboutPage.module.css'

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

export default function AboutPage() {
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
    document.title = 'About Koovalam — Rooted in Nature. Connected to Soul.'
    window.scrollTo(0, 0)
    return () => {
      document.title = prevTitle
    }
  }, [])

  return (
    <div className={styles.aboutPage}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <Header
        transparentHero
        navItems={aboutNavItems}
        activeNavId="about"
        onOpenEnquiry={openEnquiryModal}
      />

      <main id="main">
        {/* SECTION 1 — PAGE HERO */}
        <section className={styles.hero} aria-label="About Koovalam">
          <div className={styles.heroMedia} aria-hidden="true">
            <img
              src={aboutHeroData.image}
              alt={aboutHeroData.imageAlt}
              className={styles.heroImage}
              fetchPriority="high"
              decoding="async"
            />
            <div className={styles.heroOverlay} />
          </div>

          <div className="wrap">
            <div className={styles.heroContent}>
              <div className={styles.heroEyebrow}>
                <LeafMark color="var(--antique-gold-soft)" size={14} />
                <span>{aboutHeroData.eyebrow}</span>
              </div>
              <h1 className={styles.heroTitle}>{aboutHeroData.heading}</h1>
              <p className={styles.heroSubtitle}>{aboutHeroData.subheading}</p>
              <div className={styles.heroRule} aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* SECTION 2 — OUR VISION */}
        <section className={styles.visionSection} id="vision" aria-labelledby="vision-heading">
          <div className="wrap">
            <Reveal>
              <div className={styles.visionHeader}>
                <div className={styles.sectionEyebrow}>
                  <LeafMark color="var(--antique-brass)" size={13} />
                  <span>{ourVisionData.eyebrow}</span>
                </div>
                <h2 id="vision-heading" className={styles.sectionHeading}>
                  {ourVisionData.heading}
                </h2>
                <p className={styles.visionLead}>{ourVisionData.paragraphs[0]}</p>
                {ourVisionData.paragraphs.slice(1).map((text, idx) => (
                  <p key={idx} className={styles.visionSubcopy}>
                    {text}
                  </p>
                ))}
              </div>

              <div className={styles.visionPanorama}>
                <picture>
                  <source srcSet={ourVisionData.image} type="image/webp" />
                  <img
                    src={ourVisionData.fallbackImage}
                    alt={ourVisionData.imageAlt}
                    className={styles.visionImage}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 3 — OUR APPROACH */}
        <section className={styles.approachSection} id="approach" aria-labelledby="approach-heading">
          <div className="wrap">
            <Reveal>
              <div className={styles.approachGrid}>
                <div className={styles.approachMediaCol}>
                  <div className={styles.approachImageFrame}>
                    <img
                      src={ourApproachData.image}
                      alt={ourApproachData.imageAlt}
                      className={styles.approachImage}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>

                <div className={styles.approachCopyCol}>
                  <div className={styles.sectionEyebrow}>
                    <LeafMark color="var(--antique-brass)" size={13} />
                    <span>{ourApproachData.eyebrow}</span>
                  </div>
                  <h2 id="approach-heading" className={styles.sectionHeading}>
                    {ourApproachData.heading}
                  </h2>
                  <div className={styles.approachParagraphs}>
                    {ourApproachData.paragraphs.map((text, idx) => (
                      <p key={idx} className={styles.bodyParagraph}>
                        {text}
                      </p>
                    ))}
                  </div>
                  <div className={styles.approachPillars} aria-hidden="true">
                    <span>Ayurveda</span>
                    <span>·</span>
                    <span>Yoga</span>
                    <span>·</span>
                    <span>Meditation</span>
                    <span>·</span>
                    <span>Nature</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 4 — OUR WELLNESS EXPERIENCES */}
        <section
          className={styles.experiencesSection}
          id="wellness-experiences"
          aria-labelledby="experiences-heading"
        >
          <div className="wrap">
            <Reveal>
              <div className={styles.experiencesHeader}>
                <div className={styles.sectionEyebrow}>
                  <LeafMark color="var(--antique-brass)" size={13} />
                  <span>{wellnessExperiencesData.eyebrow}</span>
                </div>
                <h2 id="experiences-heading" className={styles.sectionHeading}>
                  {wellnessExperiencesData.heading}
                </h2>
              </div>

              <div className={styles.experiencesGrid}>
                {wellnessExperiencesData.items.map((item) => (
                  <article key={item.num} className={styles.experienceItem}>
                    <div className={styles.experienceMedia}>
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className={styles.experienceImage}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                            e.currentTarget.src = item.fallbackImage
                          }
                        }}
                      />
                    </div>
                    <div className={styles.experienceMeta}>
                      <span className={styles.experienceNum} aria-hidden="true">
                        {item.num}
                      </span>
                      <h3 className={styles.experienceTitle}>{item.title}</h3>
                    </div>
                    <p className={styles.experienceDesc}>{item.description}</p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 5 — OUR PROGRAMMES */}
        <section
          className={styles.programmesSection}
          id="programmes"
          aria-labelledby="programmes-heading"
        >
          <div className="wrap">
            <Reveal>
              <div className={styles.programmesHeader}>
                <div className={styles.sectionEyebrow}>
                  <LeafMark color="var(--antique-brass)" size={13} />
                  <span>{ourProgrammesData.eyebrow}</span>
                </div>
                <h2 id="programmes-heading" className={styles.sectionHeading}>
                  {ourProgrammesData.heading}
                </h2>
              </div>

              <div className={styles.programmesList}>
                {ourProgrammesData.items.map((prog, idx) => (
                  <article
                    key={prog.num}
                    className={`${styles.programmePanel} ${
                      idx % 2 === 1 ? styles.programmePanelReverse : ''
                    }`}
                  >
                    <div className={styles.programmeMedia}>
                      <img
                        src={prog.image}
                        alt={prog.imageAlt}
                        className={styles.programmeImage}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (prog.fallbackImage && e.currentTarget.src !== prog.fallbackImage) {
                            e.currentTarget.src = prog.fallbackImage
                          }
                        }}
                      />
                    </div>
                    <div className={styles.programmeContent}>
                      <span className={styles.programmeIndex}>
                        Programme {prog.num}
                      </span>
                      <h3 className={styles.programmeTitle}>{prog.title}</h3>
                      <p className={styles.programmeDesc}>{prog.description}</p>
                      <div className={styles.programmeAction}>
                        <a href={prog.ctaHref} className="btn-travel-primary">
                          <span>{prog.ctaLabel}</span>
                          <ArrowIcon />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 6 — OUR BELIEF */}
        <section className={styles.beliefSection} id="belief" aria-labelledby="belief-heading">
          <div className={styles.beliefBackdrop} aria-hidden="true" />
          <div className={styles.beliefVignette} aria-hidden="true" />
          <div className="wrap">
            <Reveal>
              <div className={styles.beliefInner}>
                <div className={styles.beliefEmblem} aria-hidden="true">
                  <LeafMark
                    color="var(--antique-gold-soft)"
                    stemColor="var(--antique-brass)"
                    size={50}
                  />
                </div>
                <h2 id="belief-heading" className={styles.beliefEyebrow}>
                  {ourBeliefData.heading}
                </h2>
                <p className={styles.beliefStatement}>{ourBeliefData.statement}</p>
                <div className={styles.beliefDivider} aria-hidden="true" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 7 — CLOSING CALL TO ACTION */}
        <section
          className={styles.closingCtaSection}
          aria-labelledby="closing-cta-heading"
        >
          <div className="wrap">
            <Reveal>
              <div className={styles.closingCtaInner}>
                <h2 id="closing-cta-heading" className={styles.closingCtaHeading}>
                  {closingCtaData.heading}
                </h2>
                <p className={styles.closingCtaText}>
                  {closingCtaData.supportingText}
                </p>
                <div className={styles.closingCtaActions}>
                  <a
                    href={closingCtaData.primaryCta.href}
                    className="btn-travel-primary"
                  >
                    <span>{closingCtaData.primaryCta.label}</span>
                    <ArrowIcon />
                  </a>
                  <a
                    href={closingCtaData.secondaryCta.href}
                    className="btn-travel-secondary"
                  >
                    <span>{closingCtaData.secondaryCta.label}</span>
                    <ArrowIcon />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* SECTION 8 — FOOTER */}
      <AboutFooter onOpenEnquiry={openEnquiryModal} />

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={closeEnquiryModal}
        returnFocusRef={returnFocusRef}
      />
    </div>
  )
}
