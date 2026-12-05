import type { SkillLevel } from '../data/content'

type RunIconProps = {
  level: SkillLevel
  label?: string // text for screen readers; leave out when the icon is just decoration
}

// A ski run difficulty symbol: green circle, blue square or black diamond.
export function RunIcon({ level, label }: RunIconProps) {
  if (label) {
    return <span className={`run-icon run-icon--${level}`} role="img" aria-label={label} />
  }
  return <span className={`run-icon run-icon--${level}`} aria-hidden="true" />
}
