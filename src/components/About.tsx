import { aboutPhotos, skills, type SkillLevel } from '../data/content'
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
        About Me!
      </h2>

      <div className="about">
        {/* Left column: your story */}
        <div className="about__text">
          <div className="about__story">
            <p className="about__tagline"></p>

          <p>
            I'm a 2nd year Computer Science with a minor in Data Science student at the University of Calgary who enjoys taking messy data and turning it
            into something clear and useful, from dashboards to analysis that answers real questions, and saves time!
          </p>

          <p>
            I'm a former national-level freestyle skier <strong>(hence the skiing theme)</strong> with multiple podium finishes that has started to also pursue running with two
            sub-1:50 half marathons, now setting sights on the Calgary Marathon

          </p>

          <p>
            This past summer I worked as a <strong>Data Management Intern at Enbridge</strong>, and I placed{' '}
            <strong>2nd at the Enbridge x Databricks hackathon</strong>.
          </p>

          <p>
            Outside of school, I'm on the <strong>Ice Crew at the Saddledome</strong>, and you'll usually
            find me <strong>rock climbing</strong>, <strong>running</strong>, <strong>skiing</strong>, or anything related to the outdoors!
          </p>
          </div>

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
        </div>

        {/* Right column: photos. The first one is large, the rest sit underneath. */}
        <div className="about__photos">
          {aboutPhotos.map((photo, i) => {
            const size = i === 0 ? ' about__photo--wide' : ''
            return photo.src ? (
              <img key={i} className={`about__photo${size}`} src={photo.src} alt={photo.alt} loading="lazy" />
            ) : (
              <div key={i} className={`about__photo about__placeholder${size}`} role="img" aria-label={photo.alt}>
                Add a photo
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}