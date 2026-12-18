import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import BrandPhilosophy from '../components/brand/BrandPhilosophy.jsx'
import AboutFooter from '../components/AboutFooter.jsx'
import EnquiryModal from '../components/form/EnquiryModal.jsx'
import SleepProgramPopup from '../components/SleepProgramPopup.jsx'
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

      <div className="about-nav-wrap">
        <Header
          transparentHero
          navItems={aboutNavItems}
          activeNavId="about"
          onOpenEnquiry={openEnquiryModal}
        />
      </div>

      <main id="main">
        {/* SECTION 1 — MEDITATION-LED EDITORIAL HERO */}
        <BrandPhilosophy />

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

        {/* SECTION 4 — OUR WELLNESS EXPERIENCES */}
        <section
          className="we-section"
          id="wellness-experiences"
          aria-labelledby="experiences-heading"
        >
          <div className="we-wrap">
            <div className="we-grid">
              {/* Left Column: Header + Items 01–03 */}
              <div className="we-col-left">
                <div className="we-eyebrow">
                  <LeafMark color="var(--antique-brass)" size={14} />
                  <span>HOLISTIC PILLARS</span>
                </div>
                <h2 id="experiences-heading" className="we-heading">
                  {wellnessExperiencesData.heading}
                </h2>
                <p className="we-sub">
                  A transformative journey through eight foundational pathways of wellbeing.
                </p>

                <ul className="we-list we-list-left">
                  {[...featuredExperiences, ...supportingExperiences]
                    .slice(0, 3)
                    .map((item) => (
                      <li key={item.num} className="we-item">
                        <span className="we-num" aria-hidden="true">
                          {item.num} —
                        </span>
                        <div>
                          <h3 className="we-title">{item.title}</h3>
                          <p className="we-desc">{item.description}</p>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>

              {/* Middle-Right Column: Items 04–08 */}
              <div className="we-col-mid">
                <ul className="we-list we-list-top">
                  {[...featuredExperiences, ...supportingExperiences]
                    .slice(3, 6)
                    .map((item) => (
                      <li key={item.num} className="we-item">
                        <span className="we-num" aria-hidden="true">
                          {item.num} —
                        </span>
                        <div>
                          <h3 className="we-title">{item.title}</h3>
                          <p className="we-desc">{item.description}</p>
                        </div>
                      </li>
                    ))}
                </ul>

                <ul className="we-list we-list-bottom">
                  {[...featuredExperiences, ...supportingExperiences]
                    .slice(6, 8)
                    .map((item) => (
                      <li key={item.num} className="we-item">
                        <span className="we-num" aria-hidden="true">
                          {item.num} —
                        </span>
                        <div>
                          <h3 className="we-title">{item.title}</h3>
                          <p className="we-desc">{item.description}</p>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="we-cta-wrap">
              <a className="we-cta" href="#programmes">
                Explore the full journey of wellness <span aria-hidden="true">→</span>
              </a>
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
      <SleepProgramPopup />
    </div>
  )
}
