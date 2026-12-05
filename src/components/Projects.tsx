import { projects, type Project } from '../data/content'
import { RunIcon } from './RunIcon'

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="card">
      <h3 className="card__title">{project.title}</h3>
      <p className="card__text">{project.description}</p>
      <ul className="tags">
        {project.tags.map((tag) => (
          <li key={tag} className="tag">
            {tag}
          </li>
        ))}
      </ul>
      {project.link && (
        <a className="card__link" href={project.link} target="_blank" rel="noreferrer">
          View project →
        </a>
      )}
    </article>
  )
}

export function Projects() {
  return (
    <section id="projects" className="section">
      <h2 className="section__title">
        <RunIcon level="blue" />
        Projects
      </h2>
      <div className="cards">
        {projects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  )
}
