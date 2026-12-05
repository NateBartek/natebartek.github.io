import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

// Returns true if the visitor has asked their computer to reduce motion.
// The scene uses this to keep the chairs, skiers and snow still for them.
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(QUERY).matches)

  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return reduced
}
