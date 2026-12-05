import { skills, type SkillLevel } from '../data/content'
import { RunIcon } from './RunIcon'

const LEVEL_NAMES: Record<SkillLevel, string> = {
  green: 'Learning',
  blue: 'Comfortable',
  black: 'Expert',
}

const LEVELS: SkillLevel[] = ['green', 'blue', 'black']

export function About() {
  return (
    <section id="about" className="section">
      <h2 className="section__title">
        <RunIcon level="green" />
        About
      </h2>
      <p className="section__lead">
        Write a few sentences about yourself here: what you study, what you like building, and what you get up to
        when you're not at a computer.
      </p>

      <h3 className="section__subtitle">Skills, rated like ski runs</h3>
      <ul className="skills">
        {skills.map((skill) => (
          <li key={skill.name} className="skill">
            <RunIcon level={skill.level} label={LEVEL_NAMES[skill.level]} />
            {skill.name}
          </li>
        ))}
      </ul>
      <p className="legend">
        {LEVELS.map((level) => (
          <span key={level} className="legend__item">
            <RunIcon level={level} />
            {LEVEL_NAMES[level]}
          </span>
        ))}
      </p>
    </section>
  )
}
