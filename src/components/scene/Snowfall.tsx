// Gives a number between 0 and 1 that looks random but is the same every
// time for the same seed, so the flakes don't jump around when React re-renders.
function seeded(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

const FLAKES = Array.from({ length: 45 }, (_, i) => ({
  x: seeded(i + 1) * 1200,
  r: 1.5 + seeded(i + 101) * 2.5,
  duration: 9 + seeded(i + 201) * 9,
  delay: -seeded(i + 301) * 18,
}))

// Light snow drifting down over the scene. The falling motion is in App.css.
export function Snowfall() {
  return (
    <g>
      {FLAKES.map((flake, i) => (
        <circle
          key={i}
          className="flake"
          cx={flake.x}
          cy={-20}
          r={flake.r}
          style={{ animationDuration: `${flake.duration}s`, animationDelay: `${flake.delay}s` }}
        />
      ))}
    </g>
  )
}
