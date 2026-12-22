import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import EnquirySection from '../components/EnquirySection.jsx'
import AboutFooter from '../components/AboutFooter.jsx'
import FloatingWhatsApp from '../components/FloatingWhatsApp.jsx'
import EnquiryModal from '../components/form/EnquiryModal.jsx'
import SleepProgramPopup from '../components/SleepProgramPopup.jsx'

const contactNavItems = [
  { href: '/', id: 'home', label: 'Home' },
  { href: '/about', id: 'about', label: 'About' },
  { href: '/wellness', id: 'wellness', label: 'Wellness' },
  { href: '/retreat', id: 'retreat', label: 'Retreat' },
  { href: '/blogs', id: 'blogs', label: 'Blogs' },
  { href: '/contact', id: 'contact', label: 'Contact' },
]

export default function ContactPage() {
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
    document.title = 'Contact & Retreat Enquiry | Koovalam'
    window.scrollTo(0, 0)
    return () => {
      document.title = prevTitle
    }
  }, [])

  return (
    <div>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <Header
        forceSolid
        navItems={contactNavItems}
        activeNavId="contact"
        onOpenEnquiry={openEnquiryModal}
      />

      <main id="main" style={{ paddingTop: 'var(--header-h, 84px)', minHeight: '75vh' }}>
        <EnquirySection />
      </main>

      <AboutFooter onOpenEnquiry={openEnquiryModal} />
      <FloatingWhatsApp />

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={closeEnquiryModal}
        returnFocusRef={returnFocusRef}
      />
      <SleepProgramPopup />
    </div>
  )
}
