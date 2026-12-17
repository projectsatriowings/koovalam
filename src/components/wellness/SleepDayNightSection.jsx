import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { wellnessOverviewData } from '../../data/wellnessPageData.js'
import styles from './SleepDayNightSection.module.css'

const DAY_BADGES = [
  { id: 'day-stress', label: 'Stress', tilt: -5 },
  { id: 'day-routines', label: 'Irregular routines', tilt: 4 },
  { id: 'day-screens', label: 'Excessive screen exposure', tilt: 3 },
  { id: 'day-habits', label: 'Lifestyle habits', tilt: -4 },
]

const NIGHT_BADGES = [
  { id: 'night-science', label: 'Basic sleep science', tilt: -4 },
  { id: 'night-yoga', label: 'Traditional yoga practices', tilt: 3 },
  { id: 'night-breath', label: 'Breathing techniques', tilt: 4 },
  { id: 'night-mindfulness', label: 'Mindfulness', tilt: -3 },
  { id: 'night-relaxation', label: 'Guided relaxation', tilt: 2 },
]

function clamp01(v) {
  return Math.min(1, Math.max(0, v))
}

function mixRgb(a, b, k) {
  const rgb = a.map((v, i) => Math.round(v + (b[i] - v) * k))
  return `rgb(${rgb.join(',')})`
}

function buildWavePath(t) {
  const rough = 1 - t / 100
  const amp = 3 + 28 * rough
  let d = 'M0 35'
  for (let x = 10; x <= 1200; x += 10) {
    const y =
      35 +
      amp *
        ((1 - rough) * Math.sin(x / 48) +
          rough * Math.sin(x * 1.7) * Math.cos(x / 31))
    d += `L${x} ${y.toFixed(1)}`
  }
  return d
}

export default function SleepDayNightSection() {
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined') return true
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [offsets, setOffsets] = useState({})

  const clockRef = useRef(0)
  const waitUntilRef = useRef(0)
  const draggingRef = useRef(false)
  const activeDragRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => {
      setPlaying(!media.matches)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // 18s loop: 4s day, 4s to night, 6s night, 4s back to day
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!playing || draggingRef.current || Date.now() < waitUntilRef.current) {
        return
      }
      clockRef.current = (clockRef.current + 50) % 18000
      const clock = clockRef.current
      const ease = (p) => (1 - Math.cos(Math.PI * p)) / 2
      let next = 0
      if (clock >= 4000 && clock < 8000) {
        next = 100 * ease((clock - 4000) / 4000)
      } else if (clock >= 8000 && clock < 14000) {
        next = 100
      } else if (clock >= 14000) {
        next = 100 - 100 * ease((clock - 14000) / 4000)
      }
      setT((prev) => (prev !== next ? next : prev))
    }, 50)
    return () => window.clearInterval(timer)
  }, [playing])

  const jumpTo = useCallback((value) => {
    const num = Number(value)
    setT(num)
    clockRef.current = num < 50 ? 0 : 8000
    waitUntilRef.current = Date.now() + 4000
  }, [])

  const handleTogglePlay = useCallback(() => {
    waitUntilRef.current = 0
    setPlaying((prev) => !prev)
  }, [])

  const handlePointerDown = useCallback(
    (id, e) => {
      e.preventDefault()
      const current = offsets[id] || { x: 0, y: 0 }
      draggingRef.current = true
      activeDragRef.current = {
        id,
        sx: e.clientX - current.x,
        sy: e.clientY - current.y,
      }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    [offsets]
  )

  const handlePointerMove = useCallback((id, e) => {
    const active = activeDragRef.current
    if (!active || active.id !== id) return
    const nextX = e.clientX - active.sx
    const nextY = e.clientY - active.sy
    setOffsets((prev) => ({
      ...prev,
      [id]: { x: nextX, y: nextY },
    }))
  }, [])

  const handlePointerEnd = useCallback(() => {
    if (!activeDragRef.current) return
    activeDragRef.current = null
    draggingRef.current = false
    waitUntilRef.current = Date.now() + 3000
  }, [])

  const isNight = t >= 50
  const k = isNight ? (t - 50) / 50 : t / 50
  const backgroundColor = isNight
    ? mixRgb([38, 62, 52], [14, 28, 22], k)
    : mixRgb([247, 244, 236], [236, 214, 180], k)
  const textColor = isNight ? '#F1EDE0' : '#24332A'

  const angle = Math.PI * (1 - t / 100)
  const orbLeft = `${50 + 49 * Math.cos(angle)}%`
  const orbTop = `${50 - 49 * Math.sin(angle)}%`
  const photoBrightness = 1 - t * 0.0025

  const wavePath = useMemo(() => buildWavePath(t), [t])

  const renderBadges = (items, start, nightGroup) =>
    items.map((badge, index) => {
      const q = clamp01((t - start - index * 6) / 20)
      const opacity = nightGroup ? q : 1 - q
      const translateY = nightGroup ? 40 * (1 - q) : -40 * q
      const scale = 0.85 + 0.15 * opacity
      const isVisible = opacity > 0
      const isInteractive = isNight === nightGroup && isVisible
      const pos = offsets[badge.id] || { x: 0, y: 0 }

      return (
        <li key={badge.id} className={styles.badgeItem}>
          <button
            type="button"
            className={styles.badgeBtn}
            tabIndex={isInteractive ? 0 : -1}
            aria-hidden={!isInteractive}
            onPointerDown={(e) => handlePointerDown(badge.id, e)}
            onPointerMove={(e) => handlePointerMove(badge.id, e)}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            style={{
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              opacity,
              visibility: isVisible ? 'visible' : 'hidden',
              pointerEvents: isInteractive ? 'auto' : 'none',
              transform: `translateY(${translateY}px) scale(${scale}) rotate(${badge.tilt}deg)`,
            }}
          >
            {badge.label}
          </button>
        </li>
      )
    })

  return (
    <section
      id="programme"
      className={`${styles.sbl} ${isNight ? styles.night : ''}`}
      style={{ backgroundColor, color: textColor }}
      aria-labelledby="sbl-heading"
    >
      <h2 id="sbl-heading" className={styles.title}>
        Sleep Better, Live Better
      </h2>

      <div className={styles.row}>
        <div className={styles.col}>
          <div
            className={styles.textLayer}
            style={{
              opacity: !isNight ? 1 : 0,
              visibility: !isNight ? 'visible' : 'hidden',
            }}
            aria-hidden={isNight}
          >
            <h3 className={styles.subHeading}>When the day won’t switch off</h3>
            <p className={styles.bodyText}>
              In today's fast-paced world, stress, irregular routines, excessive
              screen exposure and lifestyle habits can affect our ability to
              relax and maintain healthy sleep patterns.
            </p>
          </div>

          <div
            className={styles.textLayer}
            style={{
              opacity: isNight ? 1 : 0,
              visibility: isNight ? 'visible' : 'hidden',
            }}
            aria-hidden={!isNight}
          >
            <h3 className={styles.subHeading}>When the night settles in</h3>
            <p className={styles.bodyText}>
              Sleep Better, Live Better combines basic sleep science, traditional
              yoga practices, breathing techniques, mindfulness and guided
              relaxation to help you understand your sleep and develop healthier
              daily habits.
            </p>
          </div>
        </div>

        <div className={styles.circle}>
          <img
            src={wellnessOverviewData.image}
            alt="Oil bottles, a candle and green leaves on a wooden tray"
            className={styles.circleImg}
            loading="lazy"
            decoding="async"
            style={{ filter: `brightness(${photoBrightness})` }}
            onError={(e) => {
              if (
                wellnessOverviewData.fallbackImage &&
                e.currentTarget.src !== wellnessOverviewData.fallbackImage
              ) {
                e.currentTarget.src = wellnessOverviewData.fallbackImage
              }
            }}
          />
          <div className={styles.ring} aria-hidden="true" />
          <div
            className={styles.orb}
            style={{ left: orbLeft, top: orbTop }}
            aria-hidden="true"
          />
        </div>

        <div className={styles.col}>
          <ul className={styles.badgeList}>{renderBadges(DAY_BADGES, 15, false)}</ul>
          <ul className={`${styles.badgeList} ${styles.nightList}`}>
            {renderBadges(NIGHT_BADGES, 45, true)}
          </ul>
        </div>
      </div>

      <svg
        className={styles.waveSvg}
        viewBox="0 0 1200 70"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d={wavePath}
          stroke="#B89B5E"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.controlsBtn}
          onClick={() => jumpTo(0)}
        >
          Busy day
        </button>
        <input
          type="range"
          min="0"
          max="100"
          step="any"
          value={t}
          onChange={(e) => jumpTo(e.target.value)}
          className={styles.slider}
          aria-label="Slide from busy day to restful night"
        />
        <button
          type="button"
          className={styles.controlsBtn}
          onClick={() => jumpTo(100)}
        >
          Restful night
        </button>
      </div>

      <button
        type="button"
        className={styles.playBtn}
        onClick={handleTogglePlay}
      >
        {playing ? 'Pause' : 'Play'}
      </button>
    </section>
  )
}
