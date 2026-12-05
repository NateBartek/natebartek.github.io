import { links } from '../data/content'
import { RunIcon } from './RunIcon'

// The contact section, styled as a lift ticket.
export function Contact() {
  return (
    <section id="contact" className="section">
      <h2 className="section__title">
        <RunIcon level="black" />
        Contact
      </h2>
      <div className="ticket">
        <div className="ticket__main">
          <p className="ticket__label">Season pass · 2026–27</p>
          <p className="ticket__name">Nathan Bartek</p>
          <ul className="ticket__links">
            <li>
              <a href={`mailto:${links.email}`}>{links.email}</a>
            </li>
            <li>
              <a href={links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
        <div className="ticket__stub" aria-hidden="true">
          <div className="ticket__barcode" />
          <span>Valid all lifts</span>
        </div>
      </div>
    </section>
  )
}
