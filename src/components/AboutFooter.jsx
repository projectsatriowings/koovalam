import Logo from './Logo.jsx'
import { InstagramIcon, FacebookIcon } from './SocialIcons.jsx'
import { site } from '../config/site.js'
import { track } from '../lib/analytics.js'

/**
 * Brand-focused footer for the Koovalam About page and multipage architecture.
 * Uses the exact .travel-footer visual system from Footer.jsx while keeping
 * Koovalam as the primary brand and providing multipage navigation + contact placeholders.
 */
export default function AboutFooter({ onOpenEnquiry }) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="travel-footer" role="contentinfo">
      <div className="wrap">
        <div className="footer-main-grid">
          {/* Brand Column */}
          <div className="footer-brand-col">
            <Logo light size={44} />
            <p className="footer-tagline">{site.tagline}</p>
            <p className="footer-brand-desc">
              Koovalam brings together traditional wellness wisdom and contemporary, science-informed approaches to holistic wellbeing—nurturing mind, body, and nature.
            </p>

            {/* Social Media Links */}
            <div className="footer-social-row" aria-label="Social Media">
              <a
                href="https://www.instagram.com/_koovalam_/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn footer-social-btn-instagram"
                title="Follow Koovalam on Instagram"
                aria-label="Koovalam on Instagram"
                onClick={() => track('footer_social_instagram')}
              >
                <InstagramIcon size={36} />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61596928650585"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn footer-social-btn-facebook"
                title="Follow Koovalam on Facebook"
                aria-label="Koovalam on Facebook"
                onClick={() => track('footer_social_facebook')}
              >
                <FacebookIcon size={36} />
              </a>
            </div>
          </div>

          {/* Primary Multipage Navigation */}
          <div className="footer-nav-col">
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-links-list">
              <li><a href="/">Home</a></li>
              <li><a href="/about" aria-current={typeof window !== 'undefined' && window.location.pathname === '/about' ? 'page' : undefined}>About</a></li>
              <li><a href="/wellness" aria-current={typeof window !== 'undefined' && window.location.pathname === '/wellness' ? 'page' : undefined}>Wellness</a></li>
              <li><a href="/retreat" aria-current={typeof window !== 'undefined' && (window.location.pathname === '/retreat' || window.location.pathname === '/retreats') ? 'page' : undefined}>Retreats</a></li>
              <li><a href="/contact" aria-current={typeof window !== 'undefined' && (window.location.pathname === '/contact' || window.location.pathname === '/contact-us') ? 'page' : undefined}>Contact</a></li>
            </ul>
          </div>

          {/* Contact Information Placeholders */}
          <div className="footer-facts-col">
            <h4 className="footer-col-title">Contact</h4>
            <ul className="footer-facts-list">
              <li>
                <strong>Email:</strong> [hello@koovalam.com]
              </li>
              <li>
                <strong>Phone:</strong> [+91 00000 00000]
              </li>
              <li>
                <strong>Location:</strong> [Kerala, India]
              </li>
            </ul>
          </div>

          {/* Enquiry Action */}
          <div className="footer-contact-col">
            <h4 className="footer-col-title">Connect With Us</h4>
            <p className="footer-contact-note">
              Interested in our wellness programmes or upcoming retreats? Reach out to our team.
            </p>
            <div className="footer-contact-actions">
              <button
                type="button"
                className="btn btn-travel-ghost btn-sm footer-enquiry-btn"
                onClick={(e) => {
                  track('footer_cta_enquiry_about')
                  onOpenEnquiry?.(e.currentTarget)
                }}
              >
                <span>Enquire Now</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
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

        <div className="footer-divider-line" aria-hidden="true" />

        <div className="footer-bottom-row">
          <p className="footer-health-disclaimer">
            Koovalam wellness practices support personal mindfulness, gentle movement, and holistic wellbeing. They are non-clinical and do not replace individual medical advice or care.
          </p>
          <div className="footer-legal-links" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.85rem' }}>
            <a href="/privacy-policy.html" style={{ color: 'var(--text-muted, #a3b899)', textDecoration: 'none' }}>Privacy Policy</a>
            <span aria-hidden="true">·</span>
            <a href="/terms.html" style={{ color: 'var(--text-muted, #a3b899)', textDecoration: 'none' }}>Terms &amp; Conditions</a>
          </div>
          <div className="footer-copyright">
            © {currentYear} {site.brand}. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  )
}

