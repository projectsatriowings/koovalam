import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import RetreatHeroSection from '../components/retreat/RetreatHeroSection.jsx'
import DayOneTrailSection from '../components/retreat/DayOneTrailSection.jsx'
import DayTwoSunArcSection from '../components/retreat/DayTwoSunArcSection.jsx'
import DayThreeTimelineSection from '../components/retreat/DayThreeTimelineSection.jsx'
import DayFourFarewellSection from '../components/retreat/DayFourFarewellSection.jsx'
import UpcomingSessionsSection from '../components/retreat/UpcomingSessionsSection.jsx'
import AboutFooter from '../components/AboutFooter.jsx'
import EnquiryModal from '../components/form/EnquiryModal.jsx'
import SleepProgramPopup from '../components/SleepProgramPopup.jsx'
import styles from './RetreatPage.module.css'

const retreatNavItems = [
  { href: '/', id: 'home', label: 'Home' },
  { href: '/about', id: 'about', label: 'About' },
  { href: '/wellness', id: 'wellness', label: 'Wellness' },
  { href: '/retreat', id: 'retreat', label: 'Retreat' },
  { href: '/blogs', id: 'blogs', label: 'Blogs' },
  { href: '/contact', id: 'contact', label: 'Contact' },
]

export default function RetreatPage() {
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
    document.title = 'Retreat — Suggested Daily Flow | Koovalam'
    window.scrollTo(0, 0)
    return () => {
      document.title = prevTitle
    }
  }, [])

  return (
    <div className={styles.retreatPage}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <div className={styles.retreatNavWrap}>
        <Header
          transparentHero
          darkLogo
          navItems={retreatNavItems}
          activeNavId="retreat"
          onOpenEnquiry={openEnquiryModal}
        />
      </div>

      <main id="main">
        <RetreatHeroSection onOpenEnquiry={openEnquiryModal} />
        <DayOneTrailSection />
        <DayTwoSunArcSection />
        <DayThreeTimelineSection />
        <DayFourFarewellSection />
        <UpcomingSessionsSection />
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
