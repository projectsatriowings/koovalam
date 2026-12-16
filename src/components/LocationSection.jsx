import { useEffect } from 'react'

const MAPS_SEARCH_URL =
  'https://www.google.com/maps/search/?api=1&query=Oxyfarm+Resorts+Mylattumala+Alattil+Wayanad+Kerala+670644'
const MAPS_DIR_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Oxyfarm+Resorts+Mylattumala+Alattil+Wayanad+Kerala+670644'

export default function LocationSection() {
  useEffect(() => {
    const cleanup = (function () {
      const root = document.getElementById('location')
      if (!root) return () => {}

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.add('in')
        return () => {}
      }

      if (!('IntersectionObserver' in window)) {
        root.classList.add('in')
        return () => {}
      }

      const io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              root.classList.add('in')
              io.disconnect()
            }
          })
        },
        { threshold: 0.18 }
      )

      io.observe(root)

      return function () {
        io.disconnect()
      }
    })()

    return cleanup
  }, [])

  return (
    <section
      className="loc-section"
      id="location"
      aria-label="Location and How to Reach"
    >
      <div className="loc-edge" aria-hidden="true" />
      <div className="loc-wrap">
        <div className="loc-grid">
          {/* Left: Illustrated Paper Map */}
          <div>
            <div className="loc-mapwrap">
              <div className="loc-map">
                <svg
                  viewBox="0 0 500 500"
                  role="img"
                  aria-label="Illustrated map of Mylattumala, Alattil in Wayanad showing distance rings and nearby landmarks"
                >
                  {/* Contour lines */}
                  <path
                    className="loc-contour"
                    d="M-20 110 Q120 70 250 130 T520 95"
                  />
                  <path
                    className="loc-contour"
                    d="M-20 210 Q140 165 265 225 T520 190"
                  />
                  <path
                    className="loc-contour"
                    d="M-20 315 Q130 280 260 335 T520 300"
                  />
                  <path
                    className="loc-contour"
                    d="M-20 420 Q150 385 280 435 T520 405"
                  />

                  {/* Dotted forest edge */}
                  <path
                    className="loc-edgeline"
                    d="M35 60 C110 90 155 45 240 85 C330 125 390 70 465 110"
                  />

                  {/* Roads */}
                  <path
                    className="loc-road1"
                    d="M110 490 C145 415 190 390 250 380 C320 368 385 320 455 245"
                  />
                  <path
                    className="loc-road2"
                    d="M110 490 C145 415 190 390 250 380 C320 368 385 320 455 245"
                  />

                  {/* Teal river on the west */}
                  <path
                    className="loc-river"
                    d="M82 -10 C60 95 115 170 78 270 C45 360 95 430 62 515"
                  />
                  <path
                    className="loc-trib"
                    d="M84 185 C120 198 148 220 175 245"
                  />
                  <text className="loc-small" x="48" y="245" transform="rotate(-78 48 245)">
                    Kabini tributary
                  </text>

                  {/* Distance rings from (250, 380) */}
                  <circle
                    className="loc-ring"
                    cx="250"
                    cy="380"
                    r="85"
                    style={{ '--d': '0.1s' }}
                  />
                  <circle
                    className="loc-ring"
                    cx="250"
                    cy="380"
                    r="165"
                    style={{ '--d': '0.28s' }}
                  />
                  <circle
                    className="loc-ring"
                    cx="250"
                    cy="380"
                    r="250"
                    style={{ '--d': '0.46s' }}
                  />

                  <text className="loc-rl" x="250" y="302">
                    3 km
                  </text>
                  <text className="loc-rl" x="250" y="222">
                    8 km
                  </text>
                  <text className="loc-rl" x="250" y="137">
                    15 km
                  </text>

                  {/* Landmarks */}
                  <g className="loc-lm" tabIndex={0}>
                    <line
                      className="loc-ray"
                      x1="250"
                      y1="380"
                      x2="185"
                      y2="325"
                    />
                    <circle cx="185" cy="325" r="4.5" />
                    <text x="175" y="314" textAnchor="end">
                      <tspan className="loc-nm">Gurukula Sanctuary </tspan>
                      <tspan className="loc-k">2 km</tspan>
                    </text>
                  </g>

                  <g className="loc-lm" tabIndex={0}>
                    <line
                      className="loc-ray"
                      x1="250"
                      y1="380"
                      x2="330"
                      y2="345"
                    />
                    <circle cx="330" cy="345" r="4.5" />
                    <text x="340" y="349">
                      <tspan className="loc-nm">Periya </tspan>
                      <tspan className="loc-k">3 km</tspan>
                    </text>
                  </g>

                  <g className="loc-lm" tabIndex={0}>
                    <line
                      className="loc-ray"
                      x1="250"
                      y1="380"
                      x2="195"
                      y2="435"
                    />
                    <circle cx="195" cy="435" r="4.5" />
                    <text x="184" y="440" textAnchor="end">
                      <tspan className="loc-nm">Alattil </tspan>
                      <tspan className="loc-sub">(village)</tspan>
                    </text>
                  </g>

                  <g className="loc-lm" tabIndex={0}>
                    <line
                      className="loc-ray"
                      x1="250"
                      y1="380"
                      x2="365"
                      y2="245"
                    />
                    <circle cx="365" cy="245" r="4.5" />
                    <text x="374" y="249">
                      <tspan className="loc-nm">Komachi Park </tspan>
                      <tspan className="loc-k">8 km</tspan>
                    </text>
                  </g>

                  <g className="loc-lm" tabIndex={0}>
                    <line
                      className="loc-ray"
                      x1="250"
                      y1="380"
                      x2="145"
                      y2="165"
                    />
                    <circle cx="145" cy="165" r="4.5" />
                    <text x="155" y="169">
                      <tspan className="loc-nm">Muneeswaran Kunnu </tspan>
                      <tspan className="loc-k">15 km</tspan>
                    </text>
                  </g>

                  {/* Retreat Pin */}
                  <a
                    className="loc-pinlink"
                    href={MAPS_SEARCH_URL}
                    target="_blank"
                    rel="noopener"
                    aria-label="Open retreat location in Google Maps"
                  >
                    <circle className="loc-hit" cx="250" cy="380" r="28" />
                    <circle className="loc-pulse" cx="250" cy="380" r="10" />
                    <circle className="loc-pulse b" cx="250" cy="380" r="10" />
                    <circle className="loc-mk" cx="250" cy="380" r="7" />
                    <text className="loc-pt" x="250" y="408" textAnchor="middle">
                      The retreat
                    </text>
                    <text className="loc-ps" x="250" y="424" textAnchor="middle">
                      Mylattumala · 750 m
                    </text>
                  </a>
                </svg>
              </div>
            </div>
            <p className="loc-note">
              Illustrative map, not to scale. Tap the pin to open Google Maps.
            </p>
          </div>

          {/* Right: Address, Travel Grid, Nearby & Links */}
          <div>
            <div className="loc-eyebrow">Location</div>
            <h2>
              Quietly set at <em>750 m</em> in Wayanad
            </h2>

            <div className="loc-addr">
              <a
                href={MAPS_SEARCH_URL}
                target="_blank"
                rel="noopener"
                aria-label="Open address in Google Maps"
              >
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <circle cx="20" cy="20" r="20" fill="#e8e1cd" />
                  <path
                    d="M20 9c-4.4 0-8 3.5-8 7.9 0 5.8 8 14.1 8 14.1s8-8.3 8-14.1C28 12.5 24.4 9 20 9zm0 10.6a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4z"
                    fill="#2f5d46"
                  />
                </svg>
              </a>
              <address>
                <b>Mylattumala</b>
                Alattil P.O., Wayanad, Kerala 670644
              </address>
            </div>

            <ul className="loc-ways">
              <li>
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="22" fill="#e8e1cd" />
                  <path
                    d="M32 20.5v-2.2l-8.5-5.3V7.5a1.5 1.5 0 0 0-3 0V13L12 18.3v2.2l8.5-2.6v6.6l-2.5 1.9V28l4-1.2 4 1.2v-1.6l-2.5-1.9v-6.6l8.5 2.6z"
                    fill="#2f5d46"
                  />
                </svg>
                <div>
                  <span className="loc-lbl">Nearest Airport</span>
                  <b>Kannur International (CNN)</b>
                  <small>about 35 km</small>
                </div>
              </li>

              <li>
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="22" fill="#e8e1cd" />
                  <path
                    d="M15 12h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-1.5l2 3h-2.4l-1.8-3h-6.6l-1.8 3h-2.4l2-3H15a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3zm0 4v6h14v-6H15zm2.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
                    fill="#2f5d46"
                  />
                </svg>
                <div>
                  <span className="loc-lbl">Nearest Railway</span>
                  <b>Thalassery Railway Station</b>
                  <small>railhead</small>
                </div>
              </li>

              <li>
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="22" fill="#e8e1cd" />
                  <path
                    d="M13 13a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v13a2 2 0 0 1-2 2v2.5a1.5 1.5 0 0 1-3 0V28H18v2.5a1.5 1.5 0 0 1-3 0V28a2 2 0 0 1-2-2V13zm2.5 2v6h13v-6h-13zm2 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
                    fill="#2f5d46"
                  />
                </svg>
                <div>
                  <span className="loc-lbl">Local Bus</span>
                  <b>Mananthavady Bus Stop</b>
                  <small>local access</small>
                </div>
              </li>

              <li>
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="22" fill="#e8e1cd" />
                  <path
                    d="M14.5 16l2-4.5a2 2 0 0 1 1.8-1.2h7.4a2 2 0 0 1 1.8 1.2l2 4.5H31a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2v2a1.5 1.5 0 0 1-3 0v-2H16v2a1.5 1.5 0 0 1-3 0v-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h1.5zm1.7 0h11.6l-1.3-3h-9l-1.3 3zm-.7 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm13 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
                    fill="#c9953f"
                  />
                </svg>
                <div>
                  <span className="loc-lbl">Pick-up</span>
                  <b>Pick-up on request</b>
                  <small>Not in package · arranged upon request</small>
                </div>
              </li>
            </ul>

            <p className="loc-near">
              <span className="loc-lbl">Nearby</span>
              <span className="loc-i">
                <b>Gurukula Botanical Sanctuary</b> 2 km
              </span>
              <span className="loc-i">
                <b>Periya</b> 3 km
              </span>
              <span className="loc-i">
                <b>Komachi Park</b> 8 km
              </span>
              <span className="loc-i">
                <b>Muneeswaran Kunnu</b> 15 km
              </span>
            </p>

            <div className="loc-links">
              <a href={MAPS_SEARCH_URL} target="_blank" rel="noopener">
                Open in Maps
              </a>
              <a href={MAPS_DIR_URL} target="_blank" rel="noopener">
                Get directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
