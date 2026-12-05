type PineProps = {
  x: number
  y: number
  scale?: number
  color?: string
}

// A snowy pine tree. (x, y) is where the trunk meets the ground.
export function Pine({ x, y, scale = 2, color = '#2E5E4E' }: PineProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-1.5} y={-5} width={3} height={5} fill="#6B4A32" />
      <polygon points="-10,-5 0,-17 10,-5" fill={color} />
      <polygon points="-8,-13 0,-24 8,-13" fill={color} />
      <polygon points="-6,-20 0,-30 6,-20" fill={color} />
      {/* snow on the tips of each layer */}
      <polygon points="-3,-14 0,-17 3,-14" fill="#FFFFFF" />
      <polygon points="-2.5,-21 0,-24 2.5,-21" fill="#FFFFFF" />
      <polygon points="-2,-28 0,-30 2,-28" fill="#FFFFFF" />
      <path d="M-10 -5 L-7 -6.5 L-4 -5 L-1 -6.5 L2 -5 L5 -6.5 L10 -5 Z" fill="#FFFFFF" opacity={0.8} />
    </g>
  )
}
