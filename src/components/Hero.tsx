import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { Chair } from './scene/Chair'
import { Pine } from './scene/Pine'
import { Skier } from './scene/Skier'
import { Snowfall } from './scene/Snowfall'
import { TrailSign } from './TrailSign'
import { useState } from 'react'
import { ResortView } from './ResortView'

// The scene is drawn on a 1200 x 600 grid (the viewBox) and stretched to fill the hero.
// When the hero is wider than 2:1, the bottom of the scene gets trimmed (xMidYMin slice).

// How high the cable starts on the left edge. Smaller = higher up.
// The chairs and the tower follow it automatically.
const CABLE_START_Y = 110
// How steeply the cable rises. If you change this, update the
// chair-ride keyframes in App.css to match.
const CABLE_SLOPE = 88 / 1200

// The tower stands at x = 600. Its top follows the cable, so it
// stretches or shrinks when you change CABLE_START_Y.
const TOWER_GROUND_Y = 308
const TOWER_TOP_Y = CABLE_START_Y + 600 * CABLE_SLOPE
const TOWER_STRETCH = (TOWER_GROUND_Y - TOWER_TOP_Y) / (TOWER_GROUND_Y - 104)

const CHAIR_COLORS = ['#E2553A', '#2F6FB0', '#F2B33D', '#3B8A3B']
const RIDE_SECONDS = 48 // keep in sync with .chair-ride in App.css

// [x, y, scale] for each tree
const BACK_TREES: [number, number, number][] = [
  [150, 330, 1.4], [300, 322, 1.3], [464, 352, 1.8], [504, 340, 1.6], [544, 356, 2],
  [844, 344, 1.6], [884, 332, 1.8], [980, 310, 1.4], [1010, 318, 1.6],
  [380, 400, 1.6], [330, 432, 1.9], [250, 474, 2.2], [430, 476, 2], [480, 524, 2.4],
]
const FRONT_TREES: [number, number, number][] = [
  [40, 500, 4.4], [300, 530, 3.4], [960, 520, 3.2], [1048, 500, 4], [1176, 470, 3.6], [1132, 505, 4.8],
]

const SKIERS = [
  {
    jacket: '#E2553A',
    duration: 14,
    delay: 0,
    path: 'M 1000 285 C 940 330, 1000 370, 900 420 S 800 500, 860 560 S 760 640, 700 680',
    rest: { x: 900, y: 420 },
  },
  {
    jacket: '#2F6FB0',
    duration: 17,
    delay: -6,
    path: 'M 760 335 C 700 380, 780 420, 690 470 S 600 540, 660 600 S 600 660, 560 690',
    rest: { x: 690, y: 470 },
  },
  {
    jacket: '#F2B33D',
    duration: 20,
    delay: -11,
    path: 'M 1150 255 C 1080 300, 1150 350, 1040 400 S 960 480, 1020 540 S 940 620, 900 680',
    rest: { x: 1040, y: 400 },
  },
]

export function Hero() {
  const animate = !usePrefersReducedMotion()
  const [resortOpen, setResortOpen] = useState(false)

  return (
    <header className="hero">
      <svg className="hero__scene" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {/* sky, sun and far mountains */}
        <rect width={1200} height={600} fill="#D8ECFA" />
        <circle cx={420} cy={40} r={26} fill="#FFF3C4" />
        <polygon points="0,260 180,140 340,220 520,100 700,200 880,120 1040,180 1200,110 1200,600 0,600" fill="#E9F1F8" />
        <polygon points="496,116 520,100 544,116 524,112" fill="#FFFFFF" />
        <polygon points="860,132 880,120 900,132 882,128" fill="#FFFFFF" />

        {/* the ski slope and old ski tracks */}
        <polygon points="0,600 0,340 400,280 760,330 1200,240 1200,600" fill="#FFFFFF" />
        <g fill="none" stroke="#DCE7F0" strokeWidth={2}>
          <path d="M 1000 285 C 940 330, 1000 370, 900 420 S 800 500, 860 560" />
          <path d="M 1150 255 C 1080 300, 1150 350, 1040 400 S 960 480, 1020 540" />
        </g>

        {BACK_TREES.map(([x, y, scale]) => (
          <Pine key={`${x}-${y}`} x={x} y={y} scale={scale} />
        ))}

        {/* lift tower */}
        <g
          stroke="#5F6B76"
          strokeWidth={3}
          fill="none"
          transform={`translate(0 ${TOWER_GROUND_Y}) scale(1 ${TOWER_STRETCH}) translate(0 ${-TOWER_GROUND_Y})`}
        >
          <path vectorEffect="non-scaling-stroke" d="M588 308 L596 106 M612 308 L604 106 M580 104 H620" />
          <path
            vectorEffect="non-scaling-stroke"
            d="M592 280 L608 240 M608 280 L592 240 M594 220 L606 180 M606 220 L594 180 M597 160 L603 125 M603 160 L597 125"
          />
        </g>
        <rect x={576} y={TOWER_TOP_Y - 6} width={48} height={6} rx={2} fill="#4A5560" />

        {/* cable */}
        <line x1={0} y1={CABLE_START_Y} x2={1200} y2={CABLE_START_Y + 1200 * CABLE_SLOPE} stroke="#4A5560" strokeWidth={2} />

        {SKIERS.map((skier) => (
          <Skier key={skier.jacket} {...skier} animate={animate} />
        ))}

        {/* chairs: each one rides along the cable, offset so they're evenly spaced */}
        {CHAIR_COLORS.map((color, i) => {
          const restX = 180 + i * 280
          return (
            <g
              key={color}
              className={animate ? 'chair-ride' : undefined}
              style={animate ? { animationDelay: `${(-RIDE_SECONDS / CHAIR_COLORS.length) * i}s` } : undefined}
              transform={animate ? undefined : `translate(${restX} ${restX * CABLE_SLOPE})`}
            >
              <g transform={`translate(0 ${CABLE_START_Y})`}>
                <g className={animate ? 'chair-sway' : undefined}>
                  <Chair jacket={color} />
                </g>
              </g>
            </g>
          )
        })}

        {FRONT_TREES.map(([x, y, scale]) => (
          <Pine key={`${x}-${y}`} x={x} y={y} scale={scale} />
        ))}

        {animate && <Snowfall />}
      </svg>

      <div className="hero__title">
        <h1>Nathan Bartek</h1>
        <button type="button" className="hero__resort-button" onClick={() => setResortOpen(true)}>
          Full page view
        </button>
      </div>

      <TrailSign />
      {resortOpen && <ResortView onClose={() => setResortOpen(false)} />}
    </header>
  )
}