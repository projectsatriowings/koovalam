export default function BrandPhilosophy() {
  return (
    <section
      id="philosophy"
      className="ab-hero-banner"
      aria-label="About Koovalam — Our Philosophy"
    >
      <img
        src="images/about-hero-banner.jpg"
        alt="About Koovalam — A Journey Towards Holistic Wellbeing"
        width="1920"
        height="1080"
        fetchPriority="high"
        decoding="async"
      />

      {/* Right-side editorial content */}
      <div className="ab-banner-content">
        <div className="ab-lotus" aria-hidden="true">
          <svg viewBox="0 0 28 20" width="24" height="17" fill="none">
            <path
              d="M14 2c2.2 3.2 3.2 6.4 3.2 9.2 0 2.5-1.4 4.3-3.2 4.3s-3.2-1.8-3.2-4.3C10.8 8.4 11.8 5.2 14 2z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M14 15.5c-4.2 0-7.6-2.4-9.2-6.2 3.2-.4 6 1 7.8 3.6M14 15.5c4.2 0 7.6-2.4 9.2-6.2-3.2-.4-6 1-7.8 3.6"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="ab-eyebrow">
          <span className="ab-line" aria-hidden="true" />
          <span>OUR PHILOSOPHY</span>
          <span className="ab-line" aria-hidden="true" />
        </div>

        <h1 className="ab-heading">Koovalam</h1>
        <p className="ab-subtitle">A Journey Towards Holistic Wellbeing</p>
        <p className="ab-desc">
          At Koovalam, our vision is to inspire a healthier, more balanced and
          mindful life — a retreat where nature, wellness and inner peace come
          together.
        </p>

        <div className="ab-pillars" role="list">
          <div className="ab-pillar" role="listitem">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M19 4C12.5 4.3 7.8 7.4 5.2 13.5c-.7 1.7-1 3.6-1.2 5.5 1.9-.2 3.8-.5 5.5-1.2C15.6 15.2 18.7 10.5 19 4z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M4 20l9.5-9.5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            <span>Holistic Wellness</span>
          </div>

          <div className="ab-pillar" role="listitem">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle
                cx="12"
                cy="6"
                r="2.2"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <path
                d="M6.5 18.5c1.5-2.5 3.4-4 5.5-4s4 1.5 5.5 4M8.5 13.5L12 10.5l3.5 3"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Mindful Living</span>
          </div>

          <div className="ab-pillar" role="listitem">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 18l5.5-9 3.5 5.5 2.5-3.5 6.5 7H3z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
            <span>Nature Inspired</span>
          </div>

          <div className="ab-pillar" role="listitem">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 20s-7-4.5-7-9.8C5 7.4 7.2 5.5 9.5 5.5c1.3 0 2.1.7 2.5 1.4.4-.7 1.2-1.4 2.5-1.4 2.3 0 4.5 1.9 4.5 4.7C19 15.5 12 20 12 20z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
            <span>Inner Peace</span>
          </div>
        </div>

        <a className="ab-cta" href="#vision">
          <span>Discover Our Philosophy</span>
          <span className="ab-cta-circle" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </section>
  )
}
