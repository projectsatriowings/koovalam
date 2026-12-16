import { useEffect, useState } from 'react'
import { compactFaqs } from '../data/retreat.js'
import { track } from '../lib/analytics.js'
import { scrollToEnquiry } from '../lib/scroll.js'

export default function PriceParticipation() {
  const [openFaq, setOpenFaq] = useState(null)

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
    track(`faq_toggle_${index}`)
  }
  useEffect(() => {
    const root = document.getElementById('price')
    if (!root) return
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      root.classList.add('pp-in')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            root.classList.add('pp-in')
            io.disconnect()
          }
        })
      },
      { threshold: 0.12 }
    )
    io.observe(root)
    return () => io.disconnect()
  }, [])

  const handleEnquire = () => {
    track('retreat_investment_enquire')
    scrollToEnquiry()
  }

  return (
    <>
    <section
      className="pp-section"
      id="price"
      aria-label="Retreat Investment and Guest Suitability"
    >
      <div className="pp-top">
        <div className="pp-wrap">
          <div className="pp-grid">
            {/* Left Column (~60%) */}
            <div className="pp-left">
              <div className="pp-eyebrow" aria-hidden="true">
                <span className="pp-line" />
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
                <span className="pp-line" />
              </div>

              <h2 className="pp-heading">Retreat Investment</h2>
              <p className="pp-sub">
                An investment in your well-being, in the heart of Wayanad.
              </p>

              <div className="pp-rows">
                {/* Row 1: Double Sharing */}
                <div className="pp-row">
                  <div className="pp-type">
                    <svg
                      className="pp-acc-icon"
                      viewBox="0 0 28 28"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="10"
                        cy="10"
                        r="3.2"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      />
                      <path
                        d="M4.5 21c0-3 2.5-5 5.5-5s5.5 2 5.5 5"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="18.5"
                        cy="10.5"
                        r="2.8"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      />
                      <path
                        d="M15.5 16.5c1-.4 2-.5 3-.5 2.8 0 5 1.8 5 4.8"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div>
                      <span className="pp-type-name">Double Sharing</span>
                      <span className="pp-per">per person</span>
                    </div>
                  </div>

                  <div className="pp-vsep" aria-hidden="true" />

                  <div className="pp-price-col">
                    <span className="pp-badge pp-badge-early">
                      Early Bird (until 31 Dec 2026)
                    </span>
                    <span className="pp-amount">₹12,999</span>
                  </div>

                  <div className="pp-vsep" aria-hidden="true" />

                  <div className="pp-price-col">
                    <span className="pp-badge pp-badge-reg">
                      From 1 Jan 2027
                    </span>
                    <span className="pp-amount pp-amount-reg">₹14,499</span>
                  </div>
                </div>

                {/* Row 2: Single Occupancy */}
                <div className="pp-row">
                  <div className="pp-type">
                    <svg
                      className="pp-acc-icon"
                      viewBox="0 0 28 28"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="14"
                        cy="10"
                        r="3.5"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      />
                      <path
                        d="M7.5 21.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div>
                      <span className="pp-type-name">Single Occupancy</span>
                      <span className="pp-per">per person</span>
                    </div>
                  </div>

                  <div className="pp-vsep" aria-hidden="true" />

                  <div className="pp-price-col">
                    <span className="pp-badge pp-badge-early">
                      Early Bird (until 31 Dec 2026)
                    </span>
                    <span className="pp-amount">₹15,499</span>
                  </div>

                  <div className="pp-vsep" aria-hidden="true" />

                  <div className="pp-price-col">
                    <span className="pp-badge pp-badge-reg">
                      From 1 Jan 2027
                    </span>
                    <span className="pp-amount pp-amount-reg">₹17,399</span>
                  </div>
                </div>
              </div>

              <div className="pp-meta-row">
                <span className="pp-stay-note">
                  <svg
                    viewBox="0 0 20 20"
                    width="16"
                    height="16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M16.5 3.5C11 3.8 6.8 6.4 4.5 11.5c-.6 1.4-.9 3.1-1 5 1.9-.1 3.6-.4 5-1 5.1-2.3 7.7-6.5 8-12z"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M3.5 16.5L12 8"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  3 Nights / All-Inclusive Stay
                </span>

                <button
                  type="button"
                  className="pp-cta"
                  onClick={handleEnquire}
                >
                  Enquire about your stay <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* Right Column (~40%) */}
            <div className="pp-right">
              <div className="pp-photo-frame">
                <img
                  src="images/retreat-investment.jpg"
                  alt="Misty green mountains and nature retreat in Wayanad — A slower way to feel well"
                  width="800"
                  height="960"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Organic Wave Divider */}
      <div className="pp-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 72" preserveAspectRatio="none">
          <path
            d="M0,36 C280,72 520,0 820,34 C1120,68 1300,14 1440,28 L1440,72 L0,72 Z"
            fill="#f4efe4"
          />
        </svg>
      </div>

      {/* Bottom Section: Guest Suitability */}
      <div className="pp-bottom">
        <div className="pp-wrap">
          <div className="pp-suit-row">
            <h3 className="pp-suit-heading">Is this retreat for you?</h3>

            <div className="pp-suit-items">
              <div className="pp-suit-item">
                <svg viewBox="0 0 28 24" fill="none" aria-hidden="true">
                  <path
                    d="M14 4c2 3 2.8 5.8 2.8 8.2 0 2.2-1.2 3.8-2.8 3.8s-2.8-1.6-2.8-3.8C11.2 9.8 12 7 14 4z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M14 16c-3.8 0-6.8-2.1-8.2-5.4 2.8-.4 5.4.8 7 3.1M14 16c3.8 0 6.8-2.1 8.2-5.4-2.8-.4-5.4.8-7 3.1"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
                <h4>First-time yoga practitioners</h4>
                <p>Begin your journey with ease.</p>
              </div>

              <div className="pp-suit-item">
                <svg viewBox="0 0 28 24" fill="none" aria-hidden="true">
                  <path
                    d="M14 20v-7M14 13c-3.5 0-6-2.2-6-5 0-2.2 1.8-4 4-4 .8 0 1.5.2 2 .6.5-.4 1.2-.6 2-.6 2.2 0 4 1.8 4 4 0 2.8-2.5 5-6 5z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h4>Nature seekers</h4>
                <p>Reconnect with the natural world.</p>
              </div>

              <div className="pp-suit-item">
                <svg viewBox="0 0 28 24" fill="none" aria-hidden="true">
                  <circle
                    cx="14"
                    cy="6.5"
                    r="2.2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M8.5 18.5c1.5-2.5 3.4-4 5.5-4s4 1.5 5.5 4M10.5 14l3.5-3 3.5 3"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h4>Anyone needing a pause</h4>
                <p>Take a break from the everyday.</p>
              </div>

              <div className="pp-suit-item">
                <svg viewBox="0 0 28 24" fill="none" aria-hidden="true">
                  <circle
                    cx="14"
                    cy="5.5"
                    r="2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M14 9v6l3 4M14 15l-3 4M10 12l4-2 3.5 2.5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h4>Mindful solo travellers</h4>
                <p>Find peace, on your own.</p>
              </div>
            </div>
          </div>

          <div className="pp-summary">
            <span className="pp-summary-line" aria-hidden="true" />
            <p>
              3 nights • Vegetarian meals • Gentle yoga • Nature walks • Temple
              visit
            </p>
            <span className="pp-summary-line" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>

    <section className="pp-faq-section" id="faq" aria-label="Frequently Asked Questions">
      <div className="pp-wrap">
        <div className="pp-faq-head">
          <div className="pp-eyebrow" aria-hidden="true">
            <span className="pp-line" />
            <span>QUESTIONS &amp; CLARITY</span>
            <span className="pp-line" />
          </div>
          <h2 className="pp-faq-title">Frequently Asked Questions</h2>
        </div>

        <div className="pp-faq-list">
          {compactFaqs.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q || idx} className={`pp-faq-item${isOpen ? ' open' : ''}`}>
                <button
                  type="button"
                  className="pp-faq-q"
                  aria-expanded={isOpen}
                  onClick={() => toggleFaq(idx)}
                >
                  <span>{item.q}</span>
                  <span className="pp-faq-icon" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="pp-faq-a">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
    </>
  )
}
