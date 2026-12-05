import type { SkillLevel } from '../data/content'
import { RunIcon } from './RunIcon'

type Sign = {
  href: string
  label: string
  level: SkillLevel
}

const SIGNS: Sign[] = [
  { href: '#about', label: 'About', level: 'green' },
  { href: '#projects', label: 'Projects', level: 'blue' },
  { href: '#contact', label: 'Contact', level: 'black' },
]

// The trail signpost that works as the site's navigation.
// Each plank links to a section further down the page.
export function TrailSign() {
  return (
    <nav className="trail-sign" aria-label="Main">
      <div className="trail-sign__post" aria-hidden="true" />
      {SIGNS.map((sign) => (
        <a key={sign.href} href={sign.href} className="trail-sign__plank">
          <RunIcon level={sign.level} />
          {sign.label}
        </a>
      ))}
    </nav>
  )
}
