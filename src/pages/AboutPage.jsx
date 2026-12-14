import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import AboutFooter from '../components/AboutFooter.jsx'
import EnquiryModal from '../components/form/EnquiryModal.jsx'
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
  const pageRef = useRef(null)
  const heroBgRef = useRef(null)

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

  // Subtle hero parallax on scroll
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    let ticking = false
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const el = heroBgRef.current
          if (el) {
            const offset = Math.min(window.scrollY * 0.16, 80)
            el.style.transform = `translate3d(0, ${offset}px, 0)`
          }
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Per-block scroll-triggered animations
  useEffect(() => {
    const root = pageRef.current
    if (!root) return

    const targets = Array.from(root.querySelectorAll('[data-anim]'))
    if (targets.length === 0) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add(styles.inView))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.inView)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const featuredExperiences = wellnessExperiencesData.items.slice(0, 2)
  const supportingExperiences = wellnessExperiencesData.items.slice(2)

  return (
    <div ref={pageRef} className={styles.aboutPage}>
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
        {/* SECTION 1 — EDITORIAL HERO */}
        <section className={styles.hero} aria-label="About Koovalam">
          <div ref={heroBgRef} className={styles.heroMedia} aria-hidden="true">
            <img
              src={aboutHeroData.image}
              alt={aboutHeroData.imageAlt}
              className={styles.heroImage}
              fetchPriority="high"
              decoding="async"
            />
            <div className={styles.heroOverlay} />
          </div>

          <div className={styles.aboutWrap}>
            <div className={styles.heroInner}>
              <div className={styles.heroContent}>
                <div className={styles.heroEyebrow}>
                  <LeafMark color="var(--antique-gold-soft)" size={14} />
                  <span>{aboutHeroData.eyebrow}</span>
                </div>
                <h1 className={styles.heroTitle}>{aboutHeroData.heading}</h1>
                <p className={styles.heroSubtitle}>{aboutHeroData.subheading}</p>
              </div>

              <div className={styles.heroAside}>
                <span className={styles.heroRule} aria-hidden="true" />
                <p className={styles.heroTagline}>{aboutHeroData.tagline}</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — OUR VISION (Asymmetric Editorial Feature) */}
        <section className={styles.visionSection} id="vision" aria-labelledby="vision-heading">
          <div className={styles.aboutWrap}>
            <div className={styles.visionGrid}>
              <div className={`${styles.visionCopyCol} ${styles.animUp}`} data-anim="up">
                <div className={styles.sectionEyebrow}>
                  <LeafMark color="var(--antique-brass)" size={13} />
                  <span>{ourVisionData.eyebrow}</span>
                </div>
                <h2 id="vision-heading" className={styles.sectionHeading}>
                  {ourVisionData.heading}
                </h2>
                <div className={styles.botanicalRule} aria-hidden="true" />
                <p className={styles.visionLead}>{ourVisionData.paragraphs[0]}</p>
                {ourVisionData.paragraphs.slice(1).map((text, idx) => (
                  <p key={idx} className={styles.bodyParagraph}>
                    {text}
                  </p>
                ))}
              </div>

              <div className={`${styles.visionMediaCol} ${styles.animMedia}`} data-anim="media">
                <div className={styles.visionFrame}>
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
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — OUR APPROACH (Warm Sand Alternating Visual Story) */}
        <section className={styles.approachSection} id="approach" aria-labelledby="approach-heading">
          <div className={styles.aboutWrap}>
            <div className={styles.approachGrid}>
              <div className={`${styles.approachMediaCol} ${styles.animMedia}`} data-anim="media">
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

              <div className={`${styles.approachCopyCol} ${styles.animUp}`} data-anim="up">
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
                <div className={styles.approachPillars} aria-label="Core Principles">
                  <span className={styles.pillarTag} style={{ '--pill-i': 0 }}>AYURVEDA</span>
                  <span className={styles.pillarTag} style={{ '--pill-i': 1 }}>YOGA</span>
                  <span className={styles.pillarTag} style={{ '--pill-i': 2 }}>MEDITATION</span>
                  <span className={styles.pillarTag} style={{ '--pill-i': 3 }}>NATURE</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — OUR WELLNESS EXPERIENCES (2 Feature Panels + 6 Supporting Cards) */}
        <section
          className={styles.experiencesSection}
          id="wellness-experiences"
          aria-labelledby="experiences-heading"
        >
          <div className={styles.aboutWrap}>
            <div className={`${styles.experiencesHeader} ${styles.animUp}`} data-anim="up">
              <div className={styles.sectionEyebrow}>
                <LeafMark color="var(--antique-brass)" size={13} />
                <span>{wellnessExperiencesData.eyebrow}</span>
              </div>
              <h2 id="experiences-heading" className={styles.sectionHeading}>
                {wellnessExperiencesData.heading}
              </h2>
            </div>

            {/* Row 1: Two Large Feature Panels */}
            <div className={styles.featuredExperiencesGrid}>
              {featuredExperiences.map((item, idx) => (
                <article
                  key={item.num}
                  className={`${styles.featuredExperienceCard} ${styles.animCard}`}
                  data-anim="card"
                  style={{ '--stagger': idx }}
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className={styles.featuredExperienceImage}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                        e.currentTarget.src = item.fallbackImage
                      }
                    }}
                  />
                  <div className={styles.featuredExperienceScrim} aria-hidden="true" />
                  <div className={styles.featuredExperienceOverlay}>
                    <span className={styles.featuredNum}>{item.num}</span>
                    <h3 className={styles.featuredTitle}>{item.title}</h3>
                    <p className={styles.featuredDesc}>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>

            {/* Rows 2 & 3: Six Supporting Experience Cards (3-column editorial grid) */}
            <div className={styles.supportingExperiencesGrid}>
              {supportingExperiences.map((item, idx) => (
                <article
                  key={item.num}
                  className={`${styles.experienceCard} ${styles.animCard}`}
                  data-anim="card"
                  style={{ '--stagger': idx }}
                >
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
          </div>
        </section>

        {/* SECTION 5 — OUR PROGRAMMES (Two Wide Architectural Panels) */}
        <section
          className={styles.programmesSection}
          id="programmes"
          aria-labelledby="programmes-heading"
        >
          <div className={styles.aboutWrap}>
            <div className={`${styles.programmesHeader} ${styles.animUp}`} data-anim="up">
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
                  className={`${styles.programmePanel} ${styles.animUp} ${
                    idx % 2 === 1 ? styles.programmePanelReverse : ''
                  }`}
                  data-anim="up"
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
                      <a href={prog.ctaHref} className={styles.programmeBtn}>
                        <span>{prog.ctaLabel}</span>
                        <ArrowIcon />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6 — OUR BELIEF (Emotional Heart of Koovalam) */}
        <section className={styles.beliefSection} id="belief" aria-labelledby="belief-heading">
          <div className={styles.beliefBackdrop} aria-hidden="true" />
          <div className={styles.beliefVignette} aria-hidden="true" />
          <div className={styles.aboutWrap}>
            <div className={`${styles.beliefInner} ${styles.animUp}`} data-anim="up">
              <div className={styles.beliefEmblem} aria-hidden="true">
                <LeafMark
                  color="var(--antique-gold-soft)"
                  stemColor="var(--antique-brass)"
                  size={52}
                />
              </div>
              <h2 id="belief-heading" className={styles.beliefEyebrow}>
                {ourBeliefData.heading}
              </h2>
              <p className={styles.beliefStatement}>{ourBeliefData.statement}</p>
              <div className={styles.beliefDivider} aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* SECTION 7 — FINAL CALL TO ACTION */}
        <section
          className={styles.closingCtaSection}
          aria-labelledby="closing-cta-heading"
        >
          <div className={styles.aboutWrap}>
            <div className={`${styles.closingCtaCard} ${styles.animUp}`} data-anim="up">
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
                    className={styles.programmeBtn}
                  >
                    <span>{closingCtaData.primaryCta.label}</span>
                    <ArrowIcon />
                  </a>
                  <a
                    href={closingCtaData.secondaryCta.href}
                    className={styles.secondaryCtaBtn}
                  >
                    <span>{closingCtaData.secondaryCta.label}</span>
                    <ArrowIcon />
                  </a>
                </div>
              </div>
            </div>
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
