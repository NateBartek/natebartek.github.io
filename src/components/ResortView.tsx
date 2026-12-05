import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { Chair } from './scene/Chair'
import { Pine } from './scene/Pine'
import { SkierFigure } from './scene/Skier'

// The resort is drawn on a 1600 x 900 grid and stretched to fill the screen.
const SCENE_W = 1600

// The ridge line of the main mountains, from left to right. Above this line is
// sky and below it is snow, so the physics uses it to tell when a skier is in the air.
const RIDGE: [number, number][] = [
  [0, 560], [350, 250], [560, 430], [800, 170], [1040, 420], [1250, 240], [1600, 520],
]

function ridgeY(x: number) {
  for (let i = 1; i < RIDGE.length; i++) {
    const [x1, y1] = RIDGE[i - 1]
    const [x2, y2] = RIDGE[i]
    if (x <= x2) return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)
  }
  return RIDGE[RIDGE.length - 1][1]
}

// ---------- Chairlifts ----------

type Lift = {
  bottom: [number, number]
  top: [number, number]
  seat: string // chair color, so you can follow each lift where they cross
}

// The lifts are routed so they cross over each other, like at a real resort.
const LIFTS: Lift[] = [
  { bottom: [120, 700], top: [880, 258], seat: '#E2553A' }, // red: long lift from the far left up to the centre-right
  { bottom: [620, 708], top: [330, 272], seat: '#2F6FB0' }, // blue: from beside the lodge up to the left peak
  { bottom: [980, 708], top: [785, 205], seat: '#E0A526' }, // yellow: from the right of the lodge up to the top
]
const RETURN_OFFSET = 18 // gap between the up cable and the down cable
const CHAIRS_PER_CABLE = 6
const LIFT_SECONDS = 40 // time for a chair to ride from bottom to top
const CHAIR_COLORS = ['#E2553A', '#2F6FB0', '#F2B33D', '#3B8A3B', '#7B4FB0']

// ---------- Skiers ----------

type SkierState = {
  x: number
  y: number
  vx: number
  vy: number
  mode: 'ski' | 'drag' | 'free' // skiing on their own, being dragged, or flying after a throw
  lane: number // the x position the skier drifts around while skiing
  phase: number // offsets the S-turns so skiers don't all turn together
  speed: number // how fast they ski downhill
  spin: number // rotation in degrees, for tricks in the air
  facing: 1 | -1
  groundTime: number // ms spent back on the snow after a throw
  grab: { dx: number; dy: number; x: number; y: number; t: number } // drag bookkeeping
}

const SKIER_JACKETS = ['#E2553A', '#2F6FB0', '#F2B33D', '#3B8A3B', '#7B4FB0', '#E2553A', '#2F6FB0', '#F2B33D']
const BASE_Y = 790 // skiers who reach the base start a new run from a lift top
const MAX_THROW = 28

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function startRun(s: SkierState) {
  const lift = LIFTS[Math.floor(Math.random() * LIFTS.length)]
  s.x = lift.top[0] + randomBetween(-30, 30)
  s.y = ridgeY(s.x) + 20
  s.vx = 0
  s.vy = 0
  s.lane = s.x
  s.spin = 0
  s.mode = 'ski'
}

function makeSkiers(): SkierState[] {
  return SKIER_JACKETS.map(() => {
    const s: SkierState = {
      x: 0, y: 0, vx: 0, vy: 0, mode: 'ski', lane: 0,
      phase: randomBetween(0, Math.PI * 2),
      speed: randomBetween(0.7, 1.2),
      spin: 0, facing: 1, groundTime: 0,
      grab: { dx: 0, dy: 0, x: 0, y: 0, t: 0 },
    }
    startRun(s)
    // spread them out down the mountain so they don't all start at the top
    s.y = randomBetween(s.y, BASE_Y - 40)
    return s
  })
}

// Moves one skier forward by one frame. `k` is 1 at 60 frames per second.
function step(s: SkierState, now: number, k: number, reducedMotion: boolean) {
  const ground = ridgeY(s.x) + 6

  if (s.mode === 'ski') {
    if (reducedMotion) return
    const baseTarget = s.lane < SCENE_W / 2 ? 450 : 1150 // head for the base on either side of the lodge
    s.lane += (baseTarget - s.lane) * 0.0015 * k
    const targetX = s.lane + Math.sin(now / 900 + s.phase) * 60 // S-turns
    s.vx += ((targetX - s.x) * 0.02 - s.vx) * 0.1 * k
    s.vy += (s.speed - s.vy) * 0.05 * k
    s.x += s.vx * k
    s.y = Math.max(s.y + s.vy * k, ground) // stay on the snow
    s.spin += (0 - s.spin) * 0.15 * k // straighten out after a trick
    if (s.y > BASE_Y) startRun(s)
  } else if (s.mode === 'free') {
    const inAir = s.y < ground - 1
    s.vy += (inAir ? 0.5 : 0.08) * k // gravity: strong in the air, a gentle pull downhill on snow
    s.vx *= Math.pow(inAir ? 0.995 : 0.94, k)
    if (!inAir) s.vy *= Math.pow(0.94, k)
    s.x += s.vx * k
    s.y += s.vy * k
    if (inAir) s.spin += s.vx * 1.5 * k // flying sideways makes them spin, like a freestyle trick

    // bounce gently off the edges of the scene
    if (s.x < 30 || s.x > SCENE_W - 30) {
      s.x = Math.min(Math.max(s.x, 30), SCENE_W - 30)
      s.vx *= -0.5
    }
    if (s.y < 30) {
      s.y = 30
      s.vy = 0
    }

    const newGround = ridgeY(s.x) + 6
    if (s.y >= newGround) {
      if (inAir) {
        // landing: soak up the fall and tidy the spin to the nearest upright angle
        s.vy *= 0.2
        s.spin = ((((s.spin % 360) + 540) % 360) - 180)
      }
      s.y = Math.max(s.y, newGround)
      s.groundTime += k * 16.67
      if (s.groundTime > 500) {
        s.mode = 'ski'
        s.lane = s.x
      }
    }
    if (s.y > BASE_Y + 40) startRun(s)
  }

  // face the way they're moving, with a little hysteresis so they don't flicker
  if (s.vx > 0.2) s.facing = 1
  else if (s.vx < -0.2) s.facing = -1
}

function transformFor(s: SkierState) {
  const lean = Math.max(-15, Math.min(15, s.vx * 6))
  return `translate(${s.x} ${s.y}) rotate(${s.spin + lean} 0 -30) scale(${s.facing} 1)`
}

// ---------- Scenery ----------

// [x, y, scale] for each tree
const MOUNTAIN_TREES: [number, number, number][] = [
  [40, 600, 1.6], [70, 640, 1.8], [100, 680, 2], [30, 690, 2.2],
  [400, 520, 1.6], [430, 560, 1.8], [470, 600, 2], [520, 560, 1.6], [560, 640, 2.2], [420, 650, 2], [480, 690, 2.4],
  [880, 430, 1.4], [920, 470, 1.6], [960, 510, 1.8], [1000, 560, 2], [880, 560, 1.8], [950, 640, 2.2],
  [1080, 480, 1.6], [1120, 520, 1.8], [1160, 560, 2], [1100, 600, 2], [1180, 640, 2.2],
  [1460, 600, 1.8], [1500, 560, 1.6], [1540, 620, 2], [1580, 580, 1.8], [1520, 690, 2.4],
]
const FRONT_TREES: [number, number, number][] = [
  [30, 860, 3.6], [110, 890, 4], [300, 880, 3], [1220, 895, 3.2], [1440, 900, 4.2], [1500, 870, 3.8], [1580, 850, 3.4],
]

function LiftLine({ lift, animate }: { lift: Lift; animate: boolean }) {
  const [bx, by] = lift.bottom
  const [tx, ty] = lift.top
  // (ox, oy) points sideways from the cable, so the return cable runs parallel to it
  const length = Math.hypot(tx - bx, ty - by)
  const ox = ((by - ty) / length) * RETURN_OFFSET
  const oy = ((tx - bx) / length) * RETURN_OFFSET
  const upPath = `M ${bx} ${by} L ${tx} ${ty}`
  const downPath = `M ${tx + ox} ${ty + oy} L ${bx + ox} ${by + oy}`
  const towers = [0.25, 0.5, 0.75].map((f) => [bx + (tx - bx) * f, by + (ty - by) * f])

  return (
    <g>
      {/* towers: a crossarm holding both cables, on two legs */}
      {towers.map(([x, y]) => {
        const cx = x + ox / 2
        const cy = y + oy / 2
        return (
          <g key={x} stroke="#5F6B76" strokeWidth={3} fill="none">
            <path d={`M${cx - 5} ${cy} L${cx - 8} ${cy + 70} M${cx + 5} ${cy} L${cx + 8} ${cy + 70}`} />
            <path d={`M${x - ox * 0.35} ${y - oy * 0.35} L${x + ox * 1.35} ${y + oy * 1.35}`} />
          </g>
        )
      })}

      {/* cables */}
      <path d={upPath} stroke="#4A5560" strokeWidth={2} />
      <path d={downPath} stroke="#4A5560" strokeWidth={2} />

      {/* chairs: full ones going up, empty ones coming down */}
      {Array.from({ length: CHAIRS_PER_CABLE }, (_, i) => {
        const begin = `${(-LIFT_SECONDS / CHAIRS_PER_CABLE) * i}s`
        const f = (i + 0.5) / CHAIRS_PER_CABLE
        return (
          <g key={i}>
            <g transform={animate ? undefined : `translate(${bx + (tx - bx) * f} ${by + (ty - by) * f})`}>
              {animate && <animateMotion path={upPath} dur={`${LIFT_SECONDS}s`} begin={begin} repeatCount="indefinite" />}
              <g transform="scale(0.55)">
                <Chair jacket={CHAIR_COLORS[i % CHAIR_COLORS.length]} seat={lift.seat} />
              </g>
            </g>
            <g
              transform={
                animate ? undefined : `translate(${tx + ox + (bx - tx) * f} ${ty + oy + (by - ty) * f})`
              }
            >
              {animate && <animateMotion path={downPath} dur={`${LIFT_SECONDS}s`} begin={begin} repeatCount="indefinite" />}
              <g transform="scale(0.55)">
                <Chair empty seat={lift.seat} />
              </g>
            </g>
          </g>
        )
      })}

      {/* stations at the bottom and top, centred between the two cables */}
      {[lift.bottom, lift.top].map(([x, y]) => {
        const cx = x + ox / 2
        const cy = y + oy / 2
        return (
          <g key={`${x}-${y}`}>
            <rect x={cx - 29} y={cy - 14} width={58} height={28} rx={2} fill="#8C5A3C" />
            <polygon points={`${cx - 34},${cy - 14} ${cx},${cy - 30} ${cx + 34},${cy - 14}`} fill="#5A3A28" />
            <rect x={cx - 17} y={cy - 7} width={12} height={9} fill="#CFE8FA" />
            <rect x={cx + 5} y={cy - 7} width={12} height={9} fill="#CFE8FA" />
            <rect x={cx - 29} y={cy + 11} width={58} height={3} fill={lift.seat} />
          </g>
        )
      })}
    </g>
  )
}

function Lodge() {
  return (
    <g>
      <rect x={870} y={650} width={14} height={45} fill="#4A3A30" />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          className="resort__smoke"
          cx={877}
          cy={640}
          r={8}
          fill="#C9D3E0"
          style={{ animationDelay: `${i * -1.3}s` }}
        />
      ))}
      <rect x={700} y={725} width={200} height={75} fill="#8C5A3C" />
      <polygon points="680,728 800,640 920,728" fill="#5A3A28" />
      <polygon points="686,724 800,646 914,724 800,656" fill="#FFFFFF" />
      <polygon points="770,716 800,684 830,716" fill="#FFE7A0" />
      {[712, 742, 834, 864].map((x) => (
        <rect key={x} x={x} y={745} width={24} height={20} rx={1} fill="#CFE8FA" />
      ))}
      <rect x={788} y={755} width={24} height={45} fill="#3A2A20" />
      <rect x={690} y={798} width={220} height={6} fill="#6B4A32" />
    </g>
  )
}

// ---------- The full-screen view ----------

type ResortViewProps = {
  onClose: () => void
}

export function ResortView({ onClose }: ResortViewProps) {
  const reducedMotion = usePrefersReducedMotion()
  const animate = !reducedMotion
  const svgRef = useRef<SVGSVGElement>(null)
  const skierEls = useRef<(SVGGElement | null)[]>([])
  const skiersRef = useRef<SkierState[] | null>(null)
  if (!skiersRef.current) skiersRef.current = makeSkiers()
  const skiers = skiersRef.current

  // Close with the Escape key, and stop the page behind from scrolling
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  // The animation loop. It moves the skiers by changing their transform
  // directly, instead of through React state, so it stays smooth.
  useEffect(() => {
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const k = Math.min((now - last) / 16.67, 3)
      last = now
      skiers.forEach((s, i) => {
        step(s, now, k, reducedMotion)
        skierEls.current[i]?.setAttribute('transform', transformFor(s))
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [skiers, reducedMotion])

  // Converts a mouse or finger position on screen into scene coordinates
  function toScene(e: ReactPointerEvent) {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!matrix) return { x: 0, y: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    return { x: p.x, y: p.y }
  }

  function grabSkier(e: ReactPointerEvent<SVGGElement>, s: SkierState) {
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toScene(e)
    s.mode = 'drag'
    s.grab = { dx: s.x - p.x, dy: s.y - p.y, x: s.x, y: s.y, t: performance.now() }
    s.vx = 0
    s.vy = 0
  }

  function dragSkier(e: ReactPointerEvent<SVGGElement>, s: SkierState) {
    if (s.mode !== 'drag') return
    const p = toScene(e)
    const now = performance.now()
    const x = Math.min(Math.max(p.x + s.grab.dx, 30), SCENE_W - 30)
    const y = Math.max(p.y + s.grab.dy, 30)
    const dt = now - s.grab.t
    if (dt > 0) {
      // remember how fast the pointer is moving, so letting go throws the skier
      s.vx = s.vx * 0.5 + ((x - s.grab.x) / dt) * 16.67 * 0.5
      s.vy = s.vy * 0.5 + ((y - s.grab.y) / dt) * 16.67 * 0.5
    }
    s.x = x
    s.y = y
    s.grab = { ...s.grab, x, y, t: now }
  }

  function releaseSkier(s: SkierState) {
    if (s.mode !== 'drag') return
    const speed = Math.hypot(s.vx, s.vy)
    if (speed > MAX_THROW) {
      s.vx = (s.vx / speed) * MAX_THROW
      s.vy = (s.vy / speed) * MAX_THROW
    }
    s.mode = 'free'
    s.groundTime = 0
  }

  return createPortal(
    <div className="resort" role="dialog" aria-modal="true" aria-label="Full resort view">
      <svg ref={svgRef} className="resort__scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        {/* sky, sun and clouds */}
        <rect width={1600} height={900} fill="#D8ECFA" />
        <circle cx={1330} cy={110} r={40} fill="#FFF3C4" />
        {[
          { y: 110, duration: 120, delay: -20 },
          { y: 60, duration: 160, delay: -90 },
          { y: 160, duration: 140, delay: -55 },
        ].map((c) => (
          <g
            key={c.y}
            className="resort__cloud"
            fill="#FFFFFF"
            opacity={0.9}
            style={{ animationDuration: `${c.duration}s`, animationDelay: `${c.delay}s` }}
          >
            <ellipse cx={0} cy={c.y} rx={70} ry={20} />
            <ellipse cx={35} cy={c.y - 12} rx={45} ry={22} />
            <ellipse cx={-35} cy={c.y - 6} rx={38} ry={16} />
          </g>
        ))}

        {/* far mountain range */}
        <polygon
          points="0,420 120,300 260,380 420,220 560,330 700,180 860,320 1000,160 1160,300 1320,200 1480,320 1600,260 1600,900 0,900"
          fill="#E9F1F8"
        />
        <polygon points="400,234 420,220 440,234 422,231" fill="#FFFFFF" />
        <polygon points="980,174 1000,160 1020,174 1002,171" fill="#FFFFFF" />

        {/* main mountains, with shaded faces */}
        <polygon points={`${RIDGE.map(([x, y]) => `${x},${y}`).join(' ')} 1600,900 0,900`} fill="#F7FAFD" />
        <polygon points="350,250 560,430 470,560" fill="#E6EEF6" />
        <polygon points="800,170 1040,420 930,560" fill="#E6EEF6" />
        <polygon points="1250,240 1600,520 1440,600" fill="#E6EEF6" />

        {/* old ski tracks */}
        <g fill="none" stroke="#DCE7F0" strokeWidth={2}>
          <path d="M 790 230 C 740 300, 820 360, 760 430 S 700 540, 760 620" />
          <path d="M 340 300 C 300 360, 380 420, 320 480 S 260 580, 330 660" />
          <path d="M 1255 280 C 1210 340, 1290 400, 1230 460 S 1170 560, 1240 640" />
        </g>

        {MOUNTAIN_TREES.map(([x, y, scale]) => (
          <Pine key={`${x}-${y}`} x={x} y={y} scale={scale} />
        ))}

        {LIFTS.map((lift) => (
          <LiftLine key={lift.top[0]} lift={lift} animate={animate} />
        ))}

        {/* base area and lodge */}
        <polygon points="0,730 400,700 800,735 1200,695 1600,730 1600,900 0,900" fill="#FFFFFF" />
        <Lodge />

        {FRONT_TREES.map(([x, y, scale]) => (
          <Pine key={`${x}-${y}`} x={x} y={y} scale={scale} />
        ))}

        {/* skiers go last so they're always on top and easy to grab */}
        {skiers.map((s, i) => (
          <g
            key={i}
            ref={(el: SVGGElement | null) => {
              skierEls.current[i] = el
            }}
            className="resort__skier"
            transform={transformFor(s)}
            onPointerDown={(e: ReactPointerEvent<SVGGElement>) => grabSkier(e, s)}
            onPointerMove={(e: ReactPointerEvent<SVGGElement>) => dragSkier(e, s)}
            onPointerUp={() => releaseSkier(s)}
            onPointerCancel={() => releaseSkier(s)}
          >
            {/* a bigger invisible circle makes the skier easier to grab */}
            <circle cx={0} cy={-20} r={26} fill="transparent" />
            <SkierFigure jacket={SKIER_JACKETS[i]} scale={2.4} />
          </g>
        ))}
      </svg>

      <div className="resort__bar">
        <p className="resort__hint">Drag a skier to move them, or throw one to send it flying</p>
        <button type="button" className="resort__close" onClick={onClose} autoFocus>
          Back to site
        </button>
      </div>
    </div>,
    document.body,
  )
}