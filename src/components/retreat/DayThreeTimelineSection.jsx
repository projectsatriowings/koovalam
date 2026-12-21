import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './DayThreeTimelineSection.module.css'

// Single editable data array for Day 03 activities
const DAY_THREE_ITEMS = [
  {
    num: '01',
    group: 'MORNING',
    start: '5:00',
    period: 'AM',
    range: '5:00 – 7:30 AM',
    title: 'Tirunelli Temple visit',
    note: 'Optional ancestral rites: Bali Tharpanam / Pinda Daan.',
  },
  {
    num: '02',
    group: 'MORNING',
    start: '8:00',
    period: 'AM',
    range: '8:00 – 9:00 AM',
    title: 'Breakfast',
    note: 'Wholesome Kerala vegetarian breakfast in the open-air dining pavilion.',
  },
  {
    num: '03',
    group: 'MORNING',
    start: '10:00',
    period: 'AM',
    range: '10:00 AM – 12:00 PM',
    title: 'Yoga & meditation',
    note: 'Gentle classical postures, conscious breathing, and quiet inner stillness.',
  },
  {
    num: '04',
    group: 'MIDDAY',
    start: '12:45',
    period: 'PM',
    range: '12:45 – 2:00 PM',
    title: 'Lunch by the stream',
    note: 'Fresh seasonal lunch followed by unhurried afternoon rest.',
  },
  {
    num: '05',
    group: 'MIDDAY',
    start: '2:30',
    period: 'PM',
    range: '2:30 – 6:00 PM',
    title: 'Waterfall walk',
    note: 'Makkiyad Meenmutty Waterfall, Kunkichira Tribal Museum & Botanical Sanctuary.',
  },
  {
    num: '06',
    group: 'EVENING',
    start: '6:30',
    period: 'PM',
    range: '6:30 – 7:30 PM',
    title: 'Sunset sound bath',
    note: 'Calming evening pranayama and resonant stillness as dusk falls.',
  },
  {
    num: '07',
    group: 'EVENING',
    start: '7:45',
    period: 'PM',
    range: '7:45 – 8:30 PM',
    title: 'Dinner',
    note: 'Warm nourishing vegetarian dinner shared in soft evening light.',
  },
  {
    num: '08',
    group: 'EVENING',
    start: '9:00',
    period: 'PM',
    range: '9:00 – 10:00 PM',
    title: 'Circle of song',
    note: 'Campfire & live instrumental music before lights off at 10:30 PM.',
  },
]

const AUTO_ADVANCE_MS = 5500

export default function DayThreeTimelineSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [riderX, setRiderX] = useState(140)
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  const sectionRef = useRef(null)
  const scrollerRef = useRef(null)
  const trackRef = useRef(null)
  const nodeRefs = useRef([])
  const dragStateRef = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false })

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // Position glowing gold rider and progress axis on active node center
  const updateRiderPosition = useCallback((index, shouldScroll = false) => {
    const trackEl = trackRef.current
    const scrollerEl = scrollerRef.current
    const nodeEl = nodeRefs.current[index]
    if (!trackEl || !nodeEl) return

    const trackRect = trackEl.getBoundingClientRect()
    const nodeRect = nodeEl.getBoundingClientRect()
    const centerX = nodeRect.left - trackRect.left + nodeRect.width / 2
    setRiderX(centerX)

    if (shouldScroll && scrollerEl) {
      const targetLeft = centerX - scrollerEl.clientWidth / 2
      scrollerEl.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    }
  }, [reducedMotion])

  useLayoutEffect(() => {
    updateRiderPosition(activeIndex, false)
    const onResize = () => updateRiderPosition(activeIndex, false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [activeIndex, updateRiderPosition])

  const selectIndex = useCallback(
    (nextIdx) => {
      const wrapped = (nextIdx + DAY_THREE_ITEMS.length) % DAY_THREE_ITEMS.length
      setActiveIndex(wrapped)
      requestAnimationFrame(() => updateRiderPosition(wrapped, true))
    },
    [updateRiderPosition]
  )

  // Always auto-advance continuously every 5.5s (unless dragging or reduced motion)
  useEffect(() => {
    if (dragging || reducedMotion) return undefined
    const timer = window.setTimeout(() => {
      const next = (activeIndex + 1) % DAY_THREE_ITEMS.length
      setActiveIndex(next)
      requestAnimationFrame(() => updateRiderPosition(next, true))
    }, AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [activeIndex, dragging, reducedMotion, updateRiderPosition])

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        selectIndex(activeIndex - 1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        selectIndex(activeIndex + 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, selectIndex])

  // Desktop mouse drag-to-scroll (ignores click after drag)
  const handleMouseDown = (e) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    dragStateRef.current = {
      down: true,
      startX: e.pageX - scroller.offsetLeft,
      scrollLeft: scroller.scrollLeft,
      moved: false,
    }
    setDragging(true)
  }

  const handleMouseMove = (e) => {
    const state = dragStateRef.current
    const scroller = scrollerRef.current
    if (!state.down || !scroller) return
    const x = e.pageX - scroller.offsetLeft
    const walk = x - state.startX
    if (Math.abs(walk) > 6) {
      state.moved = true
    }
    scroller.scrollLeft = state.scrollLeft - walk
  }

  const handleMouseUpOrLeave = () => {
    if (!dragStateRef.current.down) return
    dragStateRef.current.down = false
    setDragging(false)
    window.setTimeout(() => {
      dragStateRef.current.moved = false
    }, 0)
  }

  const handleSelectItem = (idx) => {
    if (dragStateRef.current.moved) return
    selectIndex(idx)
  }

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="day-three-heading"
    >
      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <p className={styles.eyebrow}>DAY 03 · WATERFALL · FULL RETREAT DAY</p>
            <h2 id="day-three-heading" className={styles.title}>
              Sacred Journey, Sightseeing{' '}
              <span className={styles.titleAccent}>&amp; Connection</span>
            </h2>
            <p className={styles.metaLine}>Jan 24 · 5:00 AM to 10:30 PM</p>
            <p className={styles.quote}>
              “Ancient stone, living water, and shared song weave nature into memory.”
            </p>
          </div>

          <div className={styles.headerControls}>
            <span className={styles.counter} aria-live="polite">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(DAY_THREE_ITEMS.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Previous activity"
              onClick={() => selectIndex(activeIndex - 1)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Next activity"
              onClick={() => selectIndex(activeIndex + 1)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </header>

        {/* Horizontally Scrollable Timeline */}
        <div
          ref={scrollerRef}
          className={`${styles.scroller} ${dragging ? styles.scrollerDragging : ''}`}
          onMouseLeave={handleMouseUpOrLeave}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
        >
          <div ref={trackRef} className={styles.track}>
            <div className={styles.axisLine} aria-hidden="true" />
            <div
              className={styles.progressAxis}
              aria-hidden="true"
              style={{ width: `${Math.max(0, riderX - 36)}px` }}
            />
            <div
              className={styles.rider}
              aria-hidden="true"
              style={{ left: `${riderX}px` }}
            />

            {DAY_THREE_ITEMS.map((item, idx) => {
              const prevGroup = idx > 0 ? DAY_THREE_ITEMS[idx - 1].group : null
              const showGroupPill = item.group !== prevGroup
              const isAbove = idx % 2 === 0
              const isActive = activeIndex === idx
              const staggerDelay = `${(0.2 + idx * 0.08).toFixed(2)}s`

              return (
                <Fragment key={item.num}>
                  {showGroupPill && (
                    <span className={styles.groupMarker}>{item.group}</span>
                  )}

                  <div
                    className={`${styles.column} ${
                      isAbove ? styles.colAbove : styles.colBelow
                    } ${isActive ? styles.colActive : ''}`}
                  >
                    <button
                      ref={(el) => {
                        nodeRefs.current[idx] = el
                      }}
                      type="button"
                      className={`${styles.nodeBtn} ${
                        isActive ? styles.nodeActive : ''
                      }`}
                      aria-label={`Select ${item.title} (${item.range})`}
                      aria-pressed={isActive}
                      style={{ animationDelay: staggerDelay }}
                      onClick={() => handleSelectItem(idx)}
                    >
                      {isActive && (
                        <>
                          <span className={styles.rippleA} aria-hidden="true" />
                          <span className={styles.rippleB} aria-hidden="true" />
                        </>
                      )}
                    </button>

                    <span
                      className={styles.stem}
                      aria-hidden="true"
                      style={{ animationDelay: staggerDelay }}
                    />

                    <div className={styles.timeOpposite} aria-hidden="true">
                      <span className={styles.timeBig}>{item.start}</span>
                      <span className={styles.timePeriod}>{item.period}</span>
                    </div>

                    <button
                      type="button"
                      className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
                      style={{ animationDelay: staggerDelay }}
                      onClick={() => handleSelectItem(idx)}
                      aria-expanded={isActive}
                    >
                      <div className={styles.cardTop}>
                        <span className={styles.cardNum}>{item.num}</span>
                        <span className={styles.cardRange}>{item.range}</span>
                      </div>
                      <h3 className={styles.cardTitle}>{item.title}</h3>
                      <div className={styles.cardNoteWrap}>
                        <p className={styles.cardNote}>{item.note}</p>
                      </div>
                    </button>
                  </div>
                </Fragment>
              )
            })}
          </div>
        </div>

        {/* Mobile Vertical Interactive Timeline */}
        <div className={styles.mobileTimeline}>
          {DAY_THREE_ITEMS.map((item, idx) => {
            const prevGroup = idx > 0 ? DAY_THREE_ITEMS[idx - 1].group : null
            const showGroupPill = item.group !== prevGroup
            const isActive = activeIndex === idx

            return (
              <Fragment key={`m-${item.num}`}>
                {showGroupPill && (
                  <div className={styles.mobileGroupRow}>
                    <span className={styles.mobileGroupPill}>{item.group}</span>
                  </div>
                )}

                <div className={styles.mobileRow}>
                  <div className={styles.mobileSpineCol} aria-hidden="true">
                    <span
                      className={`${styles.mobileNode} ${
                        isActive ? styles.mobileNodeActive : ''
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    className={`${styles.mobileCard} ${
                      isActive ? styles.mobileCardActive : ''
                    }`}
                    aria-expanded={isActive}
                    onClick={() => selectIndex(idx)}
                  >
                    <div className={styles.mobileCardTop}>
                      <span className={styles.cardNum}>{item.num}</span>
                      <span className={styles.cardRange}>{item.range}</span>
                    </div>
                    <h3 className={styles.mobileCardTitle}>{item.title}</h3>
                    {isActive && (
                      <p className={styles.mobileCardNote}>{item.note}</p>
                    )}
                  </button>
                </div>
              </Fragment>
            )
          })}
        </div>

        {/* Auto-Advance Progress & Interaction Hint */}
        <div className={styles.bottomBar}>
          {!reducedMotion && (
            <div className={styles.autoTrack} aria-hidden="true">
              <div
                key={activeIndex}
                className={`${styles.autoFill} ${
                  dragging ? styles.autoFillPaused : ''
                }`}
              />
            </div>
          )}
          <p className={styles.hint}>
            Drag, click or use ← → to travel through the day
          </p>
        </div>
      </div>
    </section>
  )
}
