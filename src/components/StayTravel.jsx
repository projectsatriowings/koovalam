import { useEffect } from 'react'

export default function StayTravel() {
  useEffect(() => {
    const cleanup = (function () {
      const root = document.getElementById('stay-travel')
      if (!root) return () => {}

      const items = Array.prototype.slice.call(root.querySelectorAll('.rse-item'))
      const panes = Array.prototype.slice.call(root.querySelectorAll('.rse-pane'))
      let cur = 0
      let timer = null
      let touched = false
      const listeners = []

      function set(i) {
        cur = i
        items.forEach(function (el, k) {
          el.classList.toggle('on', k === i)
          const head = el.querySelector('.rse-head')
          if (head) head.setAttribute('aria-expanded', String(k === i))
        })
        panes.forEach(function (p, k) {
          p.classList.toggle('on', k === i)
        })
      }

      function stop() {
        clearInterval(timer)
        timer = null
      }

      function start() {
        if (
          touched ||
          timer ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          return
        }
        timer = setInterval(function () {
          set((cur + 1) % items.length)
        }, 6500)
      }

      items.forEach(function (el, k) {
        const h = el.querySelector('.rse-head')
        if (!h) return
        const onClick = function () {
          touched = true
          stop()
          set(k)
        }
        const onEnter = function () {
          if (window.matchMedia('(hover: hover)').matches) {
            touched = true
            stop()
            set(k)
          }
        }
        h.addEventListener('click', onClick)
        h.addEventListener('mouseenter', onEnter)
        listeners.push({ h, onClick, onEnter })
      })

      start()

      return function () {
        stop()
        listeners.forEach(function ({ h, onClick, onEnter }) {
          h.removeEventListener('click', onClick)
          h.removeEventListener('mouseenter', onEnter)
        })
      }
    })()

    return cleanup
  }, [])

  return (
    <section
      className="rse-section"
      id="stay-travel"
      aria-label="Retreat Setting and Essentials"
    >
      <div className="rse-wrap">
        <h2 className="rse-eyebrow">Retreat Setting &amp; Essentials</h2>
        <p className="rse-lead">Four things to know before you come.</p>

        <div className="rse-main">
          <ol className="rse-list" id="rse-list">
            <li className="rse-item on">
              <button type="button" className="rse-head" aria-expanded="true">
                <span className="rse-n">01</span>
                <span className="rse-w">Gather</span>
              </button>
              <div className="rse-body">
                <div className="rse-in">
                  <div>
                    <h3>The Space</h3>
                    <p>
                      An open-air pavilion among the trees for gentle yoga, slow
                      breathing and quiet sitting. Mist at dawn, birdsong,
                      nothing to rush for.
                    </p>
                  </div>
                </div>
              </div>
            </li>

            <li className="rse-item">
              <button type="button" className="rse-head" aria-expanded="false">
                <span className="rse-n">02</span>
                <span className="rse-w">Rest</span>
              </button>
              <div className="rse-body">
                <div className="rse-in">
                  <div>
                    <h3>The Stay</h3>
                    <p>
                      Clean, airy cottages tucked into the greenery, with wide
                      windows that open onto the forest. Wake to the mountain
                      breeze and sleep to the quiet. Three nights, double or
                      single occupancy.
                    </p>
                  </div>
                </div>
              </div>
            </li>

            <li className="rse-item">
              <button type="button" className="rse-head" aria-expanded="false">
                <span className="rse-n">03</span>
                <span className="rse-w">Nourish</span>
              </button>
              <div className="rse-body">
                <div className="rse-in">
                  <div>
                    <h3>The Table</h3>
                    <p>
                      One hundred percent vegetarian, cooked fresh from local
                      farm produce with coconut and mild spices. Light, tasty,
                      easy to digest, with clean drinking water throughout.
                    </p>
                  </div>
                </div>
              </div>
            </li>

            <li className="rse-item">
              <button type="button" className="rse-head" aria-expanded="false">
                <span className="rse-n">04</span>
                <span className="rse-w">Arrive</span>
              </button>
              <div className="rse-body">
                <div className="rse-in">
                  <div>
                    <h3>The Way There</h3>
                    <p>
                      Easy to reach, and we help you arrange a taxi pickup so
                      the journey is already part of the rest.
                    </p>
                    <div className="rse-route">
                      <div className="rse-stop">
                        <b>Kannur</b>
                        <small>Nearest airport</small>
                      </div>
                      <div className="rse-stop">
                        <b>Thalassery</b>
                        <small>Nearest railway</small>
                      </div>
                      <div className="rse-stop">
                        <b>Wayanad</b>
                        <small>Your retreat</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ol>

          <div className="rse-stagewrap">
            <div className="rse-stage" id="rse-stage">
              <div className="rse-pane on">
                <img
                  src="images/pavilion.jpg"
                  alt="Open-air pavilion among the trees at Koovalam"
                  width="800"
                  height="1060"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="rse-pane">
                <img
                  src="images/window-seat.jpg"
                  alt="Window seat looking into the forest"
                  width="800"
                  height="1060"
                  loading="lazy"
                  decoding="async"
                />
                <div className="rse-inset">
                  <img
                    src="images/cottage.jpg"
                    alt="Cottage among the plants"
                    width="400"
                    height="533"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
              <div className="rse-pane">
                <img
                  src="images/nourish-table.jpg"
                  alt="Vegetarian Kerala meal served on a wooden table surrounded by greenery"
                  width="800"
                  height="1060"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="rse-pane">
                <img
                  src="images/pickup-road.jpg"
                  alt="Pickup vehicle on a quiet road lined with palms"
                  width="800"
                  height="1060"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
            <div className="rse-badge" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path
                    id="rse-badge-circle"
                    d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"
                  />
                </defs>
                <text>
                  <textPath href="#rse-badge-circle">
                    Three nights · Wayanad · Beginners welcome ·
                  </textPath>
                </text>
              </svg>
              <i>✦</i>
            </div>
          </div>
        </div>

        <div className="rse-ribbon" aria-label="What to bring">
          <div className="rse-track">
            <span>Loose cotton clothes</span>
            <span>Walking shoes</span>
            <span>A light jacket for cool mornings</span>
            <span>Everything is optional</span>
            <span>Beginners welcome</span>
            <span>Pure mountain air</span>
            <span>Loose cotton clothes</span>
            <span>Walking shoes</span>
            <span>A light jacket for cool mornings</span>
            <span>Everything is optional</span>
            <span>Beginners welcome</span>
            <span>Pure mountain air</span>
          </div>
        </div>

        <div className="rse-cta">
          <span>Skip any session, sleep, or read. It is your retreat.</span>
          <a href="#enquiry">Enquire now</a>
        </div>
      </div>
    </section>
  )
}
