type SkierFigureProps = {
  jacket: string
  scale?: number
}

// Just the drawing of a skier, centered on their feet at (0, 0).
// Used by the hero scene and the full resort view.
export function SkierFigure({ jacket, scale = 2.8 }: SkierFigureProps) {
  return (
    <g transform={`scale(${scale})`}>
      <line x1={-8} y1={0} x2={8} y2={-2} stroke="#22303C" strokeWidth={1.5} strokeLinecap="round" />
      <path d="M-2 -1 L0 -7 L3 -1" stroke="#22303C" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <rect x={-3} y={-13} width={6} height={7} rx={2} fill={jacket} />
      <circle cx={0.5} cy={-15.5} r={2.4} fill="#F1C9A5" />
      <path d="M-1.9 -15.5 A2.4 2.4 0 0 1 2.9 -15.5 Z" fill={jacket} />
      <line x1={-3} y1={-10} x2={-7} y2={-1} stroke="#22303C" strokeWidth={0.8} />
      <line x1={3} y1={-10} x2={7} y2={-1} stroke="#22303C" strokeWidth={0.8} />
    </g>
  )
}

type SkierProps = {
  path: string // the route down the slope, in scene coordinates
  duration: number // seconds for one run
  delay?: number // seconds; a negative number starts partway down the run
  jacket: string
  rest: { x: number; y: number } // where the skier stands when motion is off
  animate: boolean
  scale?: number
}

// A skier carving down the slope in the hero scene.
// <animateMotion> moves the figure along `path`.
export function Skier({ path, duration, delay = 0, jacket, rest, animate, scale = 2.8 }: SkierProps) {
  return (
    <g transform={animate ? undefined : `translate(${rest.x} ${rest.y})`}>
      {animate && (
        <animateMotion path={path} dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
      )}
      <SkierFigure jacket={jacket} scale={scale} />
    </g>
  )
}